import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import { sellerContext, paidItemsFor } from "@/lib/server/seller";

export const dynamic = "force-dynamic";

// GET /api/seller/analytics → revenu & ventes par jour sur les 30 derniers jours.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    if (user.role !== "SELLER" && user.role !== "ADMIN") return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    const admin = createAdminClient();
    const { store, productIds } = await sellerContext(admin, user.id);
    const days = 30;
    const series: { date: string; revenue: number; sales: number }[] = [];
    const byDay: Record<string, { revenue: number; sales: number }> = {};
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      byDay[d] = { revenue: 0, sales: 0 };
    }

    if (store && productIds.length) {
      const { items } = await paidItemsFor(admin, productIds);
      if (items.length) {
        const orderIds = Array.from(new Set(items.map((i: any) => i.order_id)));
        const { data: orders } = await admin.from("orders").select("id,created_at").in("id", orderIds);
        const dateById: Record<string, string> = {};
        for (const o of orders ?? []) dateById[o.id] = String(o.created_at).slice(0, 10);
        for (const it of items) {
          const d = dateById[it.order_id];
          if (d && byDay[d]) { byDay[d].revenue += it.price || 0; byDay[d].sales += 1; }
        }
      }
    }
    for (const d of Object.keys(byDay)) series.push({ date: d, revenue: byDay[d].revenue, sales: byDay[d].sales });

    const revenue30 = series.reduce((s, p) => s + p.revenue, 0);
    const sales30 = series.reduce((s, p) => s + p.sales, 0);
    return NextResponse.json({ series, revenue30, sales30 });
  } catch (err) {
    return serverError(err);
  }
}
