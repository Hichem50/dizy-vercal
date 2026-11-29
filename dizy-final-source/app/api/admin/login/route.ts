import { NextResponse } from "next/server";
import { checkAdminPassword, createSessionToken, isAdminConfigured, ADMIN_COOKIE } from "@/lib/server/admin-auth";
import { hitLimit, resetLimit, sweep } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

function clientKey(req: Request): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  const ip = xff.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  return "admin-login:" + ip;
}

// POST { password } → pose le cookie de session admin si le mot de passe est correct.
export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "ADMIN_NOT_CONFIGURED" }, { status: 500 });
  }

  // Anti-force-brute : 5 tentatives / 10 min, puis verrouillage 10 min.
  sweep();
  const key = clientKey(req);
  const limit = hitLimit(key);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "TOO_MANY_ATTEMPTS", message: "Trop de tentatives. Réessayez plus tard." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const body = await req.json().catch(() => null);
  const password = String(body?.password ?? "");
  if (!checkAdminPassword(password)) {
    return NextResponse.json({ error: "BAD_PASSWORD" }, { status: 401 });
  }

  resetLimit(key); // succès → on efface le compteur d'échecs
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}

// DELETE → déconnexion admin.
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
