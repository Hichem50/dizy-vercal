import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import { sellerContext, paidItemsFor } from "@/lib/server/seller";

export const dynamic = "force-dynamic";

// GET /api/seller/overview → statistiques réelles du vendeur.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    if (user.role !== "SELLER" && user.role !== "ADMIN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    const admin = createAdminClient();
    const { store, productIds } = await sellerContext(admin, user.id);
    const empty = { products: 0, sales: 0, revenue: 0, customers: 0, reviewsCount: 0, avgRating: 0 };
    if (!store) return NextResponse.json(empty);

    const { items, paidOrderIds } = await paidItemsFor(admin, productIds);
    const revenue = items.reduce((s: number, i: any) => s + (i.price || 0), 0);

    // Clients distincts (acheteurs des commandes payées).
    let customers = 0;
    if (paidOrderIds.length) {
      const { data: orders } = await admin.from("orders").select("buyer_id").in("id", paidOrderIds);
      customers = new Set((orders ?? []).map((o: any) => o.buyer_id)).size;
    }

    // Note moyenne des avis sur ses produits.
    let reviewsCount = 0, avgRating = 0;
    if (productIds.length) {
      const { data: revs } = await admin.from("reviews").select("rating").in("product_id", productIds);
      reviewsCount = (revs ?? []).length;
      if (reviewsCount) avgRating = Math.round(((revs ?? []).reduce((s: number, r: any) => s + (r.rating || 0), 0) / reviewsCount) * 10) / 10;
    }

    return NextResponse.json({
      products: productIds.length,
      sales: items.length,
      revenue,
      customers,
      reviewsCount,
      avgRating,
    });
  } catch (err) {
    return serverError(err);
  }
}
