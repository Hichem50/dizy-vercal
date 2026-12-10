import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import {
  hasPurchasedFromStore, storeBySlug, storeRatingSummary, firstName,
} from "@/lib/server/store-reviews";

export const dynamic = "force-dynamic";

// GET /api/stores/[slug]/reviews → résumé + avis visibles + éligibilité de l'utilisateur.
export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const store = await storeBySlug(params.slug);
    if (!store) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    const admin = createAdminClient();
    const summary = await storeRatingSummary(store.id);

    const { data: rows } = await admin
      .from("store_reviews")
      .select("id,rating,comment,seller_reply,created_at,buyer_id,users!inner(full_name)")
      .eq("store_id", store.id)
      .eq("hidden", false)
      .order("created_at", { ascending: false })
      .limit(50);

    const reviews = (rows ?? []).map((r: any) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment ?? null,
      sellerReply: r.seller_reply ?? null,
      buyerName: firstName(r.users?.full_name) || null,
      createdAt: r.created_at,
    }));

    // Éligibilité (si connecté) : peut noter s'il a acheté et n'est pas le propriétaire.
    let eligible = { loggedIn: false, isOwner: false, canReview: false, hasReviewed: false, mine: null as any };
    const user = await getCurrentUser();
    if (user) {
      const isOwner = user.id === store.ownerId;
      const purchased = isOwner ? false : await hasPurchasedFromStore(user.id, store.id);
      const mineRow = (rows ?? []).find((r: any) => r.buyer_id === user.id);
      let mine = mineRow ? { rating: mineRow.rating, comment: mineRow.comment ?? "" } : null;
      if (!mine) {
        // l'avis existant pourrait être masqué : on le récupère pour pré-remplir le formulaire
        const { data: own } = await admin
          .from("store_reviews")
          .select("rating,comment")
          .eq("store_id", store.id).eq("buyer_id", user.id).maybeSingle();
        if (own) mine = { rating: own.rating, comment: own.comment ?? "" };
      }
      eligible = {
        loggedIn: true,
        isOwner,
        canReview: purchased,
        hasReviewed: Boolean(mine),
        mine,
      };
    }

    return NextResponse.json({ average: summary.average, count: summary.count, reviews, eligible });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/stores/[slug]/reviews { rating, comment } → crée/met à jour SON avis.
// Porte « acheteur vérifié » : refuse si l'utilisateur n'a pas réellement acheté.
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const store = await storeBySlug(params.slug);
    if (!store) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    if (user.id === store.ownerId) {
      return NextResponse.json({ error: "OWNER_CANNOT_REVIEW" }, { status: 403 });
    }

    const purchased = await hasPurchasedFromStore(user.id, store.id);
    if (!purchased) return NextResponse.json({ error: "NOT_A_BUYER" }, { status: 403 });

    const body = await req.json().catch(() => null);
    const rating = Math.round(Number(body?.rating));
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "INVALID_RATING" }, { status: 400 });
    }
    const comment = String(body?.comment ?? "").trim().slice(0, 500) || null;

    const admin = createAdminClient();
    const { error } = await admin
      .from("store_reviews")
      .upsert(
        { store_id: store.id, buyer_id: user.id, rating, comment, updated_at: new Date().toISOString() },
        { onConflict: "store_id,buyer_id" },
      );
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
