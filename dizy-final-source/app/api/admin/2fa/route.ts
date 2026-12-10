import { NextResponse } from "next/server";
import {
  createSessionToken, hasPreAuth, isAdminConfigured,
  ADMIN_COOKIE, ADMIN_PRE_COOKIE,
} from "@/lib/server/admin-auth";
import { verifyTotp, totpConfigured } from "@/lib/server/totp";
import { consumeBackupCode } from "@/lib/server/admin-backup";
import { hitLimit, resetLimit, sweep } from "@/lib/server/rate-limit-db";

export const dynamic = "force-dynamic";

function clientKey(req: Request): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  const ip = xff.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  return "admin-2fa:" + ip;
}

// POST { code } → vérifie le code TOTP (ou un code de secours) après le mot de passe.
// Exige le cookie intermédiaire (étape 1). Ouvre alors la session complète.
export async function POST(req: Request) {
  if (!isAdminConfigured() || !totpConfigured()) {
    return NextResponse.json({ error: "NOT_CONFIGURED" }, { status: 400 });
  }
  // L'étape 1 (mot de passe) doit avoir été franchie et non expirée.
  if (!hasPreAuth()) {
    return NextResponse.json({ error: "NO_PREAUTH", message: "Session expirée, recommencez." }, { status: 401 });
  }

  // Anti-force-brute sur le code 2FA aussi.
  sweep();
  const key = clientKey(req);
  const limit = await hitLimit(key, 5, 10 * 60_000, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "TOO_MANY_ATTEMPTS", message: "Trop de tentatives. Réessayez plus tard." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const body = await req.json().catch(() => null);
  const code = String(body?.code ?? "").trim();

  // Soit un code TOTP (6 chiffres), soit un code de secours (usage unique).
  let ok = /^\d{6}$/.test(code) ? verifyTotp(code) : false;
  if (!ok && code.length >= 8) ok = await consumeBackupCode(code);
  if (!ok) {
    return NextResponse.json({ error: "BAD_CODE" }, { status: 401 });
  }

  await resetLimit(key);
  const res = NextResponse.json({ ok: true });
  // Ouvre la session complète, ferme l'étape intermédiaire.
  res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 8,
  });
  res.cookies.set(ADMIN_PRE_COOKIE, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
