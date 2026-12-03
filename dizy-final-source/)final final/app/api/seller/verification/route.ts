import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET → état de vérification (KYC) de la boutique du vendeur.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const admin = createAdminClient();
    const { data: store } = await admin
      .from("stores")
      .select("verified,verification_status")
      .eq("owner_id", user.id)
      .maybeSingle();
    return NextResponse.json({
      verified: store?.verified ?? false,
      status: store?.verification_status ?? "NONE",
    });
  } catch (err) {
    return serverError(err);
  }
}

// POST { docPath } → le vendeur soumet une pièce d'identité → vérification PENDING.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SELLER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
    const body = await req.json().catch(() => null);
    const docPath = String(body?.docPath ?? "").trim();
    if (!docPath) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    const admin = createAdminClient();
    const { data: store } = await admin.from("stores").select("id").eq("owner_id", user.id).maybeSingle();
    if (!store) return NextResponse.json({ error: "NO_STORE" }, { status: 400 });

    const { error } = await admin
      .from("stores")
      .update({ verification_doc: docPath, verification_status: "PENDING", updated_at: new Date().toISOString() })
      .eq("id", store.id);
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, status: "PENDING" });
  } catch (err) {
    return serverError(err);
  }
}
