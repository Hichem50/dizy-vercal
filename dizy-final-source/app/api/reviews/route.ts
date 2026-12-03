import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// A-t-il acheté ce produit (commande PAYÉE) ?
async function hasPurchased(admin: any, userId: string, productId: string): Promise<boolean> {
  const { data: orders } = await admin.from("orders").select("id").eq("buyer_id", userId).eq("status", "PAID");
  const orderIds = (orders ?? []).map((o: any) => o.id);
  if (!orderIds.length) return false;
  const { data: items } = await admin.from("order_items").select("id").eq("product_id", productId).in("order_id", orderIds);
  return (items ?? []).length > 0;
}

// GET /api/reviews?productId=... → moyenne + nombre + liste des avis (public).
export async function GET(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const productId = new URL(req.url).searchParams.get("productId") || "";
    if (!productId) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    const admin = createAdminClient();

    const { data: rows } = await admin
      .from("reviews")
      .select("rating,comment,seller_reply,created_at,buyer_id")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    const list = rows ?? [];

    // Noms des acheteurs (une seule requête).
    const buyerIds = Array.from(new Set(list.map((r: any) => r.buyer_id)));
    const names: Record<string, string> = {};
    if (buyerIds.length) {
      const { data: users } = await admin.from("users").select("id,full_name").in("id", buyerIds);
      for (const u of users ?? []) names[u.id] = u.full_name || "";
    }

    const count = list.length;
    const average = count ? Math.round((list.reduce((s: number, r: any) => s + (r.rating || 0), 0) / count) * 10) / 10 : 0;

    // L'avis de l'utilisateur connecté (pour pré-remplir / modifier), le cas échéant.
    let mine: { rating: number; comment: string | null } | null = null;
    const user = await getCurrentUser();
    if (user) {
      const own = list.find((r: any) => r.buyer_id === user.id);
      if (own) mine = { rating: own.rating, comment: own.comment ?? null };
    }

    // Les avis clients ne s'affichent au public que si la boutique du produit est vérifiée (KYC).
    // Un vendeur payé mais non vérifié n'expose ni badge ni avis tant que l'admin ne l'a pas validé.
    const { data: prodRow } = await admin.from("products").select("store_id").eq("id", productId).maybeSingle();
    let storeVerified = false;
    if (prodRow?.store_id) {
      const { data: st } = await admin.from("stores").select("verified").eq("id", prodRow.store_id).maybeSingle();
      storeVerified = Boolean(st?.verified);
    }
    if (!storeVerified) {
      // On garde « mine » pour que l'acheteur puisse revoir/modifier son propre avis.
      return NextResponse.json({ average: 0, count: 0, mine, reviews: [], hidden: true });
    }

    return NextResponse.json({
      average, count, mine,
      reviews: list.map((r: any) => ({
        rating: r.rating,
        comment: r.comment ?? null,
        sellerReply: r.seller_reply ?? null,
        buyerName: names[r.buyer_id] || "Client",
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    return serverError(err);
  }
}

// POST { productId, rating, comment } → l'acheteur laisse (ou met à jour) son avis.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const body = await req.json().catch(() => null);
    const productId = String(body?.productId ?? "");
    const rating = Math.round(Number(body?.rating));
    const comment = body?.comment ? String(body.comment).trim().slice(0, 1000) : null;
    if (!productId || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const admin = createAdminClient();
    if (!(await hasPurchased(admin, user.id, productId))) {
      return NextResponse.json({ error: "NOT_PURCHASED", message: "Vous ne pouvez évaluer qu'un produit acheté." }, { status: 403 });
    }

    // Un seul avis par acheteur/produit : met à jour s'il existe, sinon insère.
    const { data: existing } = await admin
      .from("reviews")
      .select("id")
      .eq("product_id", productId)
      .eq("buyer_id", user.id)
      .maybeSingle();

    if (existing) {
      const { error } = await admin.from("reviews").update({ rating, comment }).eq("id", existing.id);
      if (error) return NextResponse.json({ error: "REVIEW_FAILED", message: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, updated: true });
    }
    const { error } = await admin.from("reviews").insert({ product_id: productId, buyer_id: user.id, rating, comment });
    if (error) return NextResponse.json({ error: "REVIEW_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, updated: false });
  } catch (err) {
    return serverError(err);
  }
}
