import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loginSchema } from "@/lib/validation";
import { envError, serverError } from "@/lib/server/http";
import { hitLimit, resetLimit, sweep } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  return xff.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    const { email, password } = parsed.data;

    // Anti-force-brute : clé par (IP + e-mail) pour protéger un compte précis
    // sans bloquer d'autres utilisateurs derrière la même IP (NAT mobile).
    sweep();
    const key = "user-login:" + clientIp(req) + ":" + email.toLowerCase();
    const limit = hitLimit(key, 7, 10 * 60_000, 10 * 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "TOO_MANY_ATTEMPTS", message: "Trop de tentatives. Réessayez dans quelques minutes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      );
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      const m = error?.message ?? "LOGIN_FAILED";
      const code = /confirm/i.test(m) ? "EMAIL_NOT_CONFIRMED" : "INVALID_CREDENTIALS";
      return NextResponse.json({ error: code, message: m }, { status: 401 });
    }

    resetLimit(key); // connexion réussie → on efface le compteur d'échecs

    const admin = createAdminClient();
    const { data: prof } = await admin.from("users").select("role").eq("id", data.user.id).maybeSingle();

    return NextResponse.json({ ok: true, role: prof?.role ?? "BUYER" });
  } catch (e) {
    return serverError(e);
  }
}
