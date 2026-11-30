// Contexte vendeur : sa boutique + les ids de ses produits (base des endpoints /api/seller/*).
export async function sellerContext(admin: any, userId: string): Promise<{ store: any | null; productIds: string[] }> {
  const { data: store } = await admin.from("stores").select("id,name,slug").eq("owner_id", userId).maybeSingle();
  if (!store) return { store: null, productIds: [] };
  const { data: products } = await admin.from("products").select("id").eq("store_id", store.id);
  return { store, productIds: (products ?? []).map((p: any) => p.id) };
}

// Ids des commandes PAYÉES contenant au moins un des produits donnés, avec le détail des articles.
export async function paidItemsFor(admin: any, productIds: string[]): Promise<{ items: any[]; paidOrderIds: string[] }> {
  if (!productIds.length) return { items: [], paidOrderIds: [] };
  const { data: items } = await admin.from("order_items").select("order_id,product_id,price").in("product_id", productIds);
  const orderIds = Array.from(new Set((items ?? []).map((i: any) => i.order_id)));
  if (!orderIds.length) return { items: [], paidOrderIds: [] };
  const { data: paid } = await admin.from("orders").select("id").in("id", orderIds).eq("status", "PAID");
  const paidOrderIds = (paid ?? []).map((o: any) => o.id);
  const paidSet = new Set(paidOrderIds);
  return { items: (items ?? []).filter((i: any) => paidSet.has(i.order_id)), paidOrderIds };
}
