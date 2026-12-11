import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import { applyCoupon, bumpCouponUse } from "@/lib/server/coupons";

export const dynamic = "force-dynamic";

const METHODS = ["BARIDIMOB", "RIP", "REDOTPAY"];

// GET /api/orders?mine=1 → commandes de l'acheteur connecté (+ jeton de téléchargement si payé).
export async function GET(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const admin = createAdminClient();

    const { data: orders, error } = await admin
      .from("orders")
      .select("id,status,payment_method,reference,total,created_at")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const out: any[] = [];
    for (const o of orders ?? []) {
      const { data: item } = await admin
        .from("order_items")
        .select("id,product_id,price,license_key,tier")
        .eq("order_id", o.id)
        .maybeSingle();
      let title: string | null = null;
      if (item) {
        const { data: prod } = await admin.from("products").select("title").eq("id", item.product_id).maybeSingle();
        title = prod?.title ?? null;
      }
      let token: string | null = null;
      if (o.status === "PAID" && item) {
        const { data: dt } = await admin
          .from("download_tokens")
          .select("token")
          .eq("order_item_id", item.id)
          .maybeSingle();
        token = dt?.token ?? null;
      }
      out.push({ id: o.id, status: o.status, title, price: o.total, token, productId: item?.product_id ?? null, licenseKey: o.status === "PAID" ? (item?.license_key ?? null) : null, tierName: (item?.tier as any)?.name ?? null });
    }
    return NextResponse.json({ orders: out });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/orders → l'acheteur commande un produit et déclare un paiement { productId, method, reference }.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const productId = String(body?.productId ?? "");
    const method = String(body?.method ?? "");
    const reference = String(body?.reference ?? "").trim();
    const receiptPath = body?.receiptPath ? String(body.receiptPath) : null;
    if (!productId || !METHODS.includes(method) || !reference) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: product } = await admin
      .from("products")
      .select("id,price,status,tiers,pwyw_min,store_id")
      .eq("id", productId)
      .eq("status", "APPROVED")
      .maybeSingle();
    if (!product) return NextResponse.json({ error: "PRODUCT_NOT_FOUND" }, { status: 404 });

    // Prix = palier choisi si le produit en a (toujours décidé côté serveur), sinon prix de base.
    const tierId = String(body?.tierId ?? "");
    const tiers = Array.isArray(product.tiers) ? product.tiers : [];
    let total = Math.round(Number(product.price));
    let tierSnap: any = null;
    if (tiers.length > 0) {
      const chosen = tiers.find((t: any) => String(t?.id) === tierId) || tiers[0];
      total = Math.round(Number(chosen?.price ?? product.price));
      tierSnap = { id: String(chosen?.id ?? ""), name: String(chosen?.name ?? ""), price: total, license: chosen?.license ?? null };
    } else if (product.pwyw_min !== null && product.pwyw_min !== undefined) {
      // « payez ce que vous voulez » : le montant vient de l'acheteur, mais le minimum est imposé côté serveur.
      const pwywMin = Math.max(0, Math.round(Number(product.pwyw_min)));
      const amount = Math.round(Number(body?.amount ?? 0));
      if (!Number.isFinite(amount) || amount < pwywMin) {
        return NextResponse.json({ error: "AMOUNT_TOO_LOW", min: pwywMin }, { status: 400 });
      }
      total = amount;
    }

    // Coupon (réduction recalculée côté serveur contre la boutique du produit).
    const cp = await applyCoupon(product.store_id, body?.couponCode, total);
    const finalTotal = Math.max(0, total - cp.discount);

    const { data: order, error: oe } = await admin
      .from("orders")
      .insert({ buyer_id: user.id, total: finalTotal, status: "PENDING", payment_method: method, reference, receipt_url: receiptPath, coupon_code: cp.code, discount: cp.discount })
      .select("id")
      .single();
    if (oe) return NextResponse.json({ error: "ORDER_CREATE_FAILED", message: oe.message }, { status: 500 });

    const { error: ie } = await admin
      .from("order_items")
      .insert({ order_id: order.id, product_id: product.id, price: finalTotal, tier: tierSnap });
    if (ie) return NextResponse.json({ error: "ORDER_ITEM_FAILED", message: ie.message }, { status: 500 });

    await bumpCouponUse(cp.couponId);

    return NextResponse.json({ ok: true, orderId: order.id, status: "PENDING" });
  } catch (err) {
    return serverError(err);
  }
}
