import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import { sellerContext } from "@/lib/server/seller";

export const dynamic = "force-dynamic";

// GET /api/seller/reviews → avis sur les produits du vendeur.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    if (user.role !== "SELLER" && user.role !== "ADMIN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    const admin = createAdminClient();
    const { store, productIds } = await sellerContext(admin, user.id);
    if (!store || !productIds.length) return NextResponse.json({ reviews: [], average: 0, count: 0 });

    const { data: rows } = await admin
      .from("reviews")
      .select("id,product_id,rating,comment,seller_reply,buyer_id,created_at")
      .in("product_id", productIds)
      .order("created_at", { ascending: false });
    const list = rows ?? [];

    const prodTitles: Record<string, string> = {};
    const { data: prods } = await admin.from("products").select("id,title").in("id", productIds);
    for (const p of prods ?? []) prodTitles[p.id] = p.title;

    const buyerIds = Array.from(new Set(list.map((r: any) => r.buyer_id)));
    const names: Record<string, string> = {};
    if (buyerIds.length) {
      const { data: users } = await admin.from("users").select("id,full_name").in("id", buyerIds);
      for (const u of users ?? []) names[u.id] = u.full_name || "";
    }

    const count = list.length;
    const average = count ? Math.round((list.reduce((s: number, r: any) => s + (r.rating || 0), 0) / count) * 10) / 10 : 0;

    return NextResponse.json({
      average, count,
      reviews: list.map((r: any) => ({
        id: r.id,
        productTitle: prodTitles[r.product_id] ?? "—",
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

// POST /api/seller/reviews → { reviewId, reply } : le vendeur répond à un avis sur SON produit.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    if (user.role !== "SELLER" && user.role !== "ADMIN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    const body = await req.json().catch(() => null);
    const reviewId = String(body?.reviewId ?? "");
    const reply = String(body?.reply ?? "").trim().slice(0, 1000);
    if (!reviewId || !reply) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    const admin = createAdminClient();
    const { productIds } = await sellerContext(admin, user.id);
    const { data: review } = await admin.from("reviews").select("id,product_id").eq("id", reviewId).maybeSingle();
    if (!review || !productIds.includes(review.product_id)) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    const { error } = await admin.from("reviews").update({ seller_reply: reply }).eq("id", reviewId);
    if (error) return NextResponse.json({ error: "REPLY_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
