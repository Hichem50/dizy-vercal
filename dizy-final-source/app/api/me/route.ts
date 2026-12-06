import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user: user ?? null });
  } catch (e) {
    return serverError(e);
  }
}

// PATCH /api/me → l'utilisateur met à jour son propre nom + téléphone.
export async function PATCH(req: Request) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const fullName = String(body?.fullName ?? "").trim().slice(0, 100);
    const phone = body?.phone == null ? "" : String(body.phone).trim().slice(0, 30);
    if (!fullName) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    const admin = createAdminClient();
    const { error } = await admin
      .from("users")
      .update({ full_name: fullName, phone: phone || null, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, fullName, phone: phone || null });
  } catch (e) {
    return serverError(e);
  }
}
