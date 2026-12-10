import { NextResponse } from "next/server";
import {
  checkAdminPassword, createSessionToken, createPreToken, isAdminConfigured,
  ADMIN_COOKIE, ADMIN_PRE_COOKIE,
} from "@/lib/server/admin-auth";
import { totpConfigured } from "@/lib/server/totp";
import { verifyCaptcha } from "@/lib/server/captcha";
import { hitLimit, resetLimit, sweep } from "@/lib/server/rate-limit-db";

export const dynamic = "force-dynamic";

const PRE_COOKIE_OPTS = { httpOnly: true, secure: true, sameSite: "strict" as const, path: "/", maxAge: 300 };

function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  return xff.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}
function clientKey(req: Request): string {
  return "admin-login:" + clientIp(req);
}

// POST { password } → pose le cookie de session admin si le mot de passe est correct.
export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "ADMIN_NOT_CONFIGURED" }, { status: 500 });
  }

  // Anti-force-brute : 5 tentatives / 10 min, puis verrouillage 10 min.
  sweep();
  const key = clientKey(req);
  const limit = await hitLimit(key);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "TOO_MANY_ATTEMPTS", message: "Trop de tentatives. Réessayez plus tard." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const body = await req.json().catch(() => null);

  // Captcha (actif seulement si TURNSTILE_SECRET est défini ; sinon ignoré).
  const captchaOk = await verifyCaptcha(String(body?.captcha ?? ""), clientIp(req));
  if (!captchaOk) {
    return NextResponse.json({ error: "CAPTCHA_FAILED", message: "Vérification anti-robot échouée." }, { status: 400 });
  }

  const password = String(body?.password ?? "");
  const username = String(body?.username ?? "");
  // Nom d'utilisateur admin optionnel (actif seulement si ADMIN_USERNAME est défini).
  const expectUser = process.env.ADMIN_USERNAME || "";
  const userOk = !expectUser || username === expectUser;
  if (!userOk || !checkAdminPassword(password)) {
    return NextResponse.json({ error: "BAD_PASSWORD" }, { status: 401 });
  }

  await resetLimit(key); // succès → on efface le compteur d'échecs

  // Si la 2FA (TOTP) est configurée : on n'ouvre PAS encore la session complète.
  // On pose un cookie intermédiaire (5 min) et on demande le code.
  if (totpConfigured()) {
    const res = NextResponse.json({ ok: true, need2fa: true });
    res.cookies.set(ADMIN_PRE_COOKIE, createPreToken(), PRE_COOKIE_OPTS);
    return res;
  }

  // Sans 2FA : session complète immédiate (comportement d'origine).
  const res = NextResponse.json({ ok: true, need2fa: false });
  res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 8,
  });
  return res;
}

// DELETE → déconnexion admin (efface la session complète ET l'étape intermédiaire).
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  const clear = { httpOnly: true, secure: true, sameSite: "strict" as const, path: "/", maxAge: 0 };
  res.cookies.set(ADMIN_COOKIE, "", clear);
  res.cookies.set(ADMIN_PRE_COOKIE, "", clear);
  return res;
}
