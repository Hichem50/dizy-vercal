import { sellerShare, PLATFORM_COMMISSION_RATE, MIN_WITHDRAWAL } from "@/lib/config";

export type Wallet = {
  gross: number; commission: number; net: number;
  withdrawn: number; pending: number; available: number;
  rate: number; min: number;
  payouts: any[];
};

// Calcule le solde d'une boutique à partir des ventes PAYÉES et des retraits.
// `admin` est le client Supabase service-role.
export async function computeWallet(admin: any, storeId: string): Promise<Wallet> {
  const { data: products } = await admin.from("products").select("id").eq("store_id", storeId);
  const productIds = (products ?? []).map((p: any) => p.id);

  let gross = 0;
  if (productIds.length) {
    const { data: items } = await admin.from("order_items").select("order_id,price,product_id").in("product_id", productIds);
    const orderIds = Array.from(new Set((items ?? []).map((i: any) => i.order_id)));
    let paidIds = new Set<string>();
    if (orderIds.length) {
      const { data: paid } = await admin.from("orders").select("id,status").in("id", orderIds).eq("status", "PAID");
      paidIds = new Set((paid ?? []).map((o: any) => o.id));
    }
    gross = (items ?? []).filter((i: any) => paidIds.has(i.order_id)).reduce((s: number, i: any) => s + (i.price || 0), 0);
  }

  const net = sellerShare(gross);
  const commission = gross - net;

  const { data: payouts } = await admin
    .from("payouts")
    .select("id,amount,method,account_info,status,reference,created_at,processed_at")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });
  const list = payouts ?? [];
  const withdrawn = list.filter((p: any) => p.status === "PAID").reduce((s: number, p: any) => s + (p.amount || 0), 0);
  const pending = list.filter((p: any) => p.status === "REQUESTED").reduce((s: number, p: any) => s + (p.amount || 0), 0);
  const available = net - withdrawn - pending;

  return {
    gross, commission, net, withdrawn, pending, available,
    rate: PLATFORM_COMMISSION_RATE, min: MIN_WITHDRAWAL,
    payouts: list.map((p: any) => ({
      id: p.id, amount: p.amount, method: p.method, accountInfo: p.account_info,
      status: p.status, reference: p.reference ?? null, createdAt: p.created_at, processedAt: p.processed_at ?? null,
    })),
  };
}
