import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { firstName } from "@/lib/server/store-reviews";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

async function ownStoreId(userId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("stores").select("id").eq("owner_id", userId).maybeSingle();
  return data?.id ?? null;
}

// GET /api/store/reviews → avis reçus par la boutique du vendeur connecté.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const storeId = await ownStoreId(user.id);
    if (!storeId) return NextResponse.json({ reviews: [] });

    const admin = createAdminClient();
    const { data } = await admin
      .from("store_reviews")
      .select("id,rating,comment,seller_reply,verified,hidden,created_at,users!inner(full_name)")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false })
      .limit(100);

    const reviews = (data ?? []).map((r: any) => ({
      id: r.id, rating: r.rating, comment: r.comment ?? null,
      sellerReply: r.seller_reply ?? null, hidden: Boolean(r.hidden), verified: Boolean(r.verified),
      buyerName: firstName(r.users?.full_name) || null, createdAt: r.created_at,
    }));
    return NextResponse.json({ reviews });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/store/reviews { reviewId, reply } → le vendeur répond à un avis DE SA boutique.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const storeId = await ownStoreId(user.id);
    if (!storeId) return NextResponse.json({ error: "NO_STORE" }, { status: 400 });

    const body = await req.json().catch(() => null);
    const reviewId = String(body?.reviewId ?? "");
    const reply = String(body?.reply ?? "").trim().slice(0, 500);
    if (!reviewId) return NextResponse.json({ error: "INVALID" }, { status: 400 });

    const admin = createAdminClient();
    // on ne met à jour que si l'avis appartient bien à SA boutique (sécurité).
    const { data, error } = await admin
      .from("store_reviews")
      .update({ seller_reply: reply || null })
      .eq("id", reviewId)
      .eq("store_id", storeId)
      .select("id");
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });
    if (!data || data.length === 0) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
