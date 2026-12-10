import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { firstName } from "@/lib/server/store-reviews";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/admin/reviews → tous les avis de boutique (pour modération).
export async function GET() {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("store_reviews")
      .select("id,rating,comment,hidden,created_at,stores!inner(name,slug),users!inner(full_name)")
      .order("created_at", { ascending: false })
      .limit(200);
    const reviews = (data ?? []).map((r: any) => ({
      id: r.id, rating: r.rating, comment: r.comment ?? null, hidden: Boolean(r.hidden),
      storeName: r.stores?.name ?? null, storeSlug: r.stores?.slug ?? null,
      buyerName: firstName(r.users?.full_name) || null, createdAt: r.created_at,
    }));
    return NextResponse.json({ reviews });
  } catch (err) {
    return serverError(err);
  }
}

// PATCH /api/admin/reviews { id, hidden } → masque / réaffiche un avis.
export async function PATCH(req: Request) {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  try {
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const hidden = Boolean(body?.hidden);
    if (!id) return NextResponse.json({ error: "INVALID" }, { status: 400 });
    const admin = createAdminClient();
    await admin.from("store_reviews").update({ hidden }).eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
