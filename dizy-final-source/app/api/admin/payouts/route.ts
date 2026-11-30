import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { notify, storeOwnerId } from "@/lib/server/notify";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/admin/payouts → demandes de retrait (en attente d'abord, puis payées récentes).
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = createAdminClient();
    const { data, error } = await db
      .from("payouts")
      .select("id,amount,method,account_info,status,reference,created_at,processed_at,stores(name,slug)")
      .order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const payouts = (data ?? []).map((p: any) => {
      const store = Array.isArray(p.stores) ? p.stores[0] : p.stores;
      return {
        id: p.id, amount: p.amount, method: p.method, accountInfo: p.account_info,
        status: p.status, reference: p.reference ?? null,
        storeName: store?.name ?? null, storeSlug: store?.slug ?? null,
        createdAt: p.created_at, processedAt: p.processed_at ?? null,
      };
    });
    return NextResponse.json({ payouts });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/admin/payouts → { id, reference } : marque un retrait comme PAYÉ (après virement manuel).
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const reference = String(body?.reference ?? "").trim();
    if (!id) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    const db = createAdminClient();
    const { data: payout } = await db.from("payouts").select("id,status,amount,store_id").eq("id", id).maybeSingle();
    if (!payout) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    if (payout.status === "PAID") return NextResponse.json({ ok: true, status: "PAID" });

    const { error } = await db
      .from("payouts")
      .update({ status: "PAID", reference: reference || null, processed_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return NextResponse.json({ error: "UPDATE_FAILED", message: error.message }, { status: 500 });
    await notify(db, await storeOwnerId(db, payout.store_id), "PAYOUT_PAID", String(payout.amount));
    return NextResponse.json({ ok: true, status: "PAID" });
  } catch (err) {
    return serverError(err);
  }
}
