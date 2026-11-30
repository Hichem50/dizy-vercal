import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import { sellerContext } from "@/lib/server/seller";

export const dynamic = "force-dynamic";

// GET /api/seller/orders → ventes des produits du vendeur (acheteur, produit, montant, statut, date).
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    if (user.role !== "SELLER" && user.role !== "ADMIN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    const admin = createAdminClient();
    const { store, productIds } = await sellerContext(admin, user.id);
    if (!store || !productIds.length) return NextResponse.json({ orders: [], customers: [] });

    const { data: items } = await admin.from("order_items").select("order_id,product_id,price").in("product_id", productIds);
    const itemList = items ?? [];
    const orderIds = Array.from(new Set(itemList.map((i: any) => i.order_id)));
    if (!orderIds.length) return NextResponse.json({ orders: [], customers: [] });

    const { data: orders } = await admin
      .from("orders")
      .select("id,buyer_id,status,total,payment_method,reference,created_at")
      .in("id", orderIds)
      .order("created_at", { ascending: false });
    const orderList = orders ?? [];

    // Titres produits + infos acheteurs (une requête chacune).
    const prodTitles: Record<string, string> = {};
    const { data: prods } = await admin.from("products").select("id,title").in("id", productIds);
    for (const p of prods ?? []) prodTitles[p.id] = p.title;

    const buyerIds = Array.from(new Set(orderList.map((o: any) => o.buyer_id)));
    const buyers: Record<string, { name: string; email: string }> = {};
    if (buyerIds.length) {
      const { data: users } = await admin.from("users").select("id,full_name,email").in("id", buyerIds);
      for (const u of users ?? []) buyers[u.id] = { name: u.full_name || "", email: u.email || "" };
    }
    const itemByOrder: Record<string, any> = {};
    for (const it of itemList) itemByOrder[it.order_id] = it;

    const out = orderList.map((o: any) => {
      const it = itemByOrder[o.id];
      const b = buyers[o.buyer_id] || { name: "", email: "" };
      return {
        id: o.id,
        productTitle: it ? (prodTitles[it.product_id] ?? "—") : "—",
        buyerName: b.name || b.email || "Client",
        buyerEmail: b.email,
        amount: it?.price ?? o.total,
        method: o.payment_method,
        reference: o.reference,
        status: o.status,
        createdAt: o.created_at,
      };
    });

    // Clients distincts (sur commandes payées) avec total dépensé.
    const custMap: Record<string, { name: string; email: string; orders: number; spent: number }> = {};
    for (const o of out) {
      if (o.status !== "PAID") continue;
      const key = o.buyerEmail || o.buyerName;
      if (!custMap[key]) custMap[key] = { name: o.buyerName, email: o.buyerEmail, orders: 0, spent: 0 };
      custMap[key].orders += 1;
      custMap[key].spent += o.amount || 0;
    }

    return NextResponse.json({ orders: out, customers: Object.values(custMap) });
  } catch (err) {
    return serverError(err);
  }
}
