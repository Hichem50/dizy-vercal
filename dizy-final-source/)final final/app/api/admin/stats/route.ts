import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { envError, serverError } from "@/lib/server/http";
import { PLATFORM_COMMISSION_RATE } from "@/lib/config";

export const dynamic = "force-dynamic";

// GET /api/admin/stats → chiffres globaux de la plateforme.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = createAdminClient();

    const [users, sellers, stores, products, orders, subs] = await Promise.all([
      db.from("users").select("id"),
      db.from("users").select("id").eq("role", "SELLER"),
      db.from("stores").select("id,status"),
      db.from("products").select("id,status"),
      db.from("orders").select("id,status,total"),
      db.from("subscriptions").select("id,status"),
    ]);

    const orderRows = orders.data ?? [];
    const paid = orderRows.filter((o: any) => o.status === "PAID");
    const revenue = paid.reduce((s: number, o: any) => s + (o.total || 0), 0);
    const commission = Math.round(revenue * (PLATFORM_COMMISSION_RATE / 100));
    const prodRows = products.data ?? [];
    const storeRows = stores.data ?? [];

    return NextResponse.json({
      users: (users.data ?? []).length,
      sellers: (sellers.data ?? []).length,
      activeSubscriptions: (subs.data ?? []).filter((s: any) => s.status === "ACTIVE").length,
      stores: storeRows.length,
      activeStores: storeRows.filter((s: any) => s.status === "ACTIVE").length,
      products: prodRows.length,
      approvedProducts: prodRows.filter((p: any) => p.status === "APPROVED").length,
      pendingProducts: prodRows.filter((p: any) => p.status === "PENDING").length,
      paidOrders: paid.length,
      revenue,
      commissionRate: PLATFORM_COMMISSION_RATE,
      commission,
    });
  } catch (err) {
    return serverError(err);
  }
}
