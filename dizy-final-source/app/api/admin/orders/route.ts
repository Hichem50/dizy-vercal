import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { notify, productOwnerId } from "@/lib/server/notify";
import { envError, serverError } from "@/lib/server/http";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// GET /api/admin/orders → commandes en attente de confirmation de paiement.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    const db = createAdminClient();
    const { data: orders, error } = await db
      .from("orders")
      .select("id,buyer_id,payment_method,reference,total,receipt_url,created_at")
      .eq("status", "PENDING")
      .order("created_at", { ascending: true });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const out: any[] = [];
    for (const o of orders ?? []) {
      const { data: item } = await db.from("order_items").select("product_id").eq("order_id", o.id).maybeSingle();
      let title: string | null = null;
      if (item) {
        const { data: prod } = await db.from("products").select("title").eq("id", item.product_id).maybeSingle();
        title = prod?.title ?? null;
      }
      const { data: buyer } = await db.from("users").select("email").eq("id", o.buyer_id).maybeSingle();

      // Reçu : lien signé temporaire pour la prévisualisation par l'admin.
      let receiptUrl: string | null = null;
      if (o.receipt_url) {
        if (/^https?:\/\//i.test(o.receipt_url)) receiptUrl = o.receipt_url;
        else {
          const { data: signed } = await db.storage.from("product-files").createSignedUrl(o.receipt_url, 300);
          receiptUrl = signed?.signedUrl ?? null;
        }
      }
      out.push({ id: o.id, title, buyerEmail: buyer?.email ?? null, method: o.payment_method, reference: o.reference, amount: o.total, receiptUrl });
    }

    // Commandes PAYÉES récentes (pour un éventuel remboursement).
    const { data: paidOrders } = await db
      .from("orders")
      .select("id,buyer_id,payment_method,reference,total,created_at")
      .eq("status", "PAID")
      .order("created_at", { ascending: false })
      .limit(40);
    const paid: any[] = [];
    for (const o of paidOrders ?? []) {
      const { data: item } = await db.from("order_items").select("product_id").eq("order_id", o.id).maybeSingle();
      let title: string | null = null;
      if (item) {
        const { data: prod } = await db.from("products").select("title").eq("id", item.product_id).maybeSingle();
        title = prod?.title ?? null;
      }
      const { data: buyer } = await db.from("users").select("email").eq("id", o.buyer_id).maybeSingle();
      paid.push({ id: o.id, title, buyerEmail: buyer?.email ?? null, method: o.payment_method, reference: o.reference, amount: o.total });
    }

    return NextResponse.json({ orders: out, paid });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/admin/orders → { id, action: "confirm" | "reject" }
// confirm → commande PAID + émission d'un jeton de téléchargement pour l'acheteur.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const action = String(body?.action ?? "");
    if (!id || (action !== "confirm" && action !== "reject" && action !== "refund")) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    const db = createAdminClient();
    const { data: order } = await db.from("orders").select("id,buyer_id").eq("id", id).maybeSingle();
    if (!order) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    if (action === "reject" || action === "refund") {
      await db.from("orders").update({ status: "REFUNDED", updated_at: new Date().toISOString() }).eq("id", id);
      // Révoque les jetons de téléchargement de cette commande.
      const { data: its } = await db.from("order_items").select("id").eq("order_id", id);
      for (const it of its ?? []) await db.from("download_tokens").delete().eq("order_item_id", it.id);
      if (action === "refund") await notify(db, order.buyer_id, "ORDER_REFUNDED", "");
      return NextResponse.json({ ok: true, status: "REFUNDED" });
    }

    await db.from("orders").update({ status: "PAID", updated_at: new Date().toISOString() }).eq("id", id);

    // Émet un jeton de téléchargement par article de la commande (s'il n'existe pas déjà).
    const { data: items } = await db.from("order_items").select("id,product_id,license_key").eq("order_id", id);
    for (const it of items ?? []) {
      const { data: existing } = await db.from("download_tokens").select("id").eq("order_item_id", it.id).maybeSingle();
      if (!existing) {
        await db.from("download_tokens").insert({
          order_item_id: it.id,
          buyer_id: order.buyer_id,
          token: crypto.randomUUID().replace(/-/g, ""),
          expires_at: new Date(Date.now() + WEEK_MS).toISOString(),
        });
      }
      // Clé de licence : si le produit a un stock de clés et que l'article n'en a pas encore,
      // on en réserve une (update conditionnel order_item_id is null → pas de double attribution).
      if (!it.license_key) {
        const { data: key } = await db.from("product_keys")
          .select("id,key_value").eq("product_id", it.product_id).is("order_item_id", null)
          .order("created_at", { ascending: true }).limit(1).maybeSingle();
        if (key) {
          const { data: claimed } = await db.from("product_keys")
            .update({ order_item_id: it.id, assigned_at: new Date().toISOString() })
            .eq("id", key.id).is("order_item_id", null).select("id");
          if (Array.isArray(claimed) && claimed.length === 1) {
            await db.from("order_items").update({ license_key: key.key_value }).eq("id", it.id);
          }
        }
      }
    }

    // Notifications : l'acheteur (commande prête) et le(s) vendeur(s) (nouvelle vente).
    const first = (items ?? [])[0];
    let title = "";
    if (first) {
      const { data: p } = await db.from("products").select("title").eq("id", first.product_id).maybeSingle();
      title = p?.title ?? "";
    }
    await notify(db, order.buyer_id, "ORDER_READY", title);
    for (const it of items ?? []) {
      await notify(db, await productOwnerId(db, it.product_id), "SALE", title);
    }
    return NextResponse.json({ ok: true, status: "PAID" });
  } catch (err) {
    return serverError(err);
  }
}
