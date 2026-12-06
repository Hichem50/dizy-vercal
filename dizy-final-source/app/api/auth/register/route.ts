import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { registerSchema } from "@/lib/validation";
import { envError, serverError } from "@/lib/server/http";
import { hitLimit, sweep } from "@/lib/server/rate-limit";
import { notify } from "@/lib/server/notify";

export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  return xff.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    // Anti-spam d'inscriptions : limite souple par IP (large, car les réseaux mobiles
    // algériens partagent beaucoup d'IP via NAT — on évite de bloquer de vrais utilisateurs).
    sweep();
    const reg = hitLimit("register:" + clientIp(req), 10, 60 * 60_000, 30 * 60_000);
    if (!reg.allowed) {
      return NextResponse.json(
        { error: "TOO_MANY_ATTEMPTS", message: "Trop d'inscriptions depuis ce réseau. Réessayez plus tard." },
        { status: 429, headers: { "Retry-After": String(reg.retryAfter) } },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "INVALID_INPUT", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const { fullName, email, password, phone, accountType } = parsed.data;

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error || !data.user) {
      return NextResponse.json({ error: "SIGNUP_FAILED", message: error?.message ?? "" }, { status: 400 });
    }

    const role = accountType === "seller" ? "SELLER" : "BUYER";

    const admin = createAdminClient();
    const { error: dbErr } = await admin.from("users").upsert(
      {
        id: data.user.id,
        email,
        full_name: fullName,
        phone: phone || null,
        role,
        email_verified: Boolean(data.user.email_confirmed_at),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (dbErr) {
      return NextResponse.json(
        {
          error: "DB_WRITE_FAILED",
          message: dbErr.message + " — exécutez supabase/schema.sql (et les GRANT) sur CE projet Supabase.",
        },
        { status: 500 }
      );
    }

    // Notification de bienvenue (best-effort) : le titre est localisé côté UI via notifLabel.
    await notify(admin, data.user.id, "WELCOME");

    return NextResponse.json({ ok: true, role, needsEmailConfirmation: !data.session });
  } catch (e) {
    return serverError(e);
  }
}
