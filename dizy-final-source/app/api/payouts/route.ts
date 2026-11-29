import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import { computeWallet } from "@/lib/server/wallet";
import { MIN_WITHDRAWAL } from "@/lib/config";

export const dynamic = "force-dynamic";

const METHODS = ["CCP", "BARIDIMOB", "RIP", "REDOTPAY"];

// POST /api/payouts → le vendeur demande un retrait { amount, method, accountInfo }.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    if (user.role !== "SELLER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    const body = await req.json().catch(() => null);
    const amount = Math.floor(Number(body?.amount));
    const method = String(body?.method ?? "");
    const accountInfo = String(body?.accountInfo ?? "").trim();

    if (!Number.isFinite(amount) || amount <= 0 || !METHODS.includes(method) || !accountInfo) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    if (amount < MIN_WITHDRAWAL) {
      return NextResponse.json({ error: "BELOW_MIN", message: `Le montant minimum de retrait est ${MIN_WITHDRAWAL} DZD.` }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: store } = await admin.from("stores").select("id").eq("owner_id", user.id).maybeSingle();
    if (!store) return NextResponse.json({ error: "NO_STORE" }, { status: 400 });

    // Recalcule le solde côté serveur — jamais confiance au client.
    const wallet = await computeWallet(admin, store.id);
    if (amount > wallet.available) {
      return NextResponse.json({ error: "INSUFFICIENT_FUNDS", message: `Solde disponible insuffisant (${wallet.available} DZD).` }, { status: 400 });
    }

    const { data: payout, error } = await admin
      .from("payouts")
      .insert({ store_id: store.id, amount, method, account_info: accountInfo, status: "REQUESTED" })
      .select("id")
      .single();
    if (error) return NextResponse.json({ error: "PAYOUT_FAILED", message: error.message }, { status: 500 });

    return NextResponse.json({ ok: true, payoutId: payout.id, available: wallet.available - amount });
  } catch (err) {
    return serverError(err);
  }
}
