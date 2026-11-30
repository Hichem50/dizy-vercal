// Création d'une notification (best-effort : n'interrompt jamais l'action principale).
// `type` est un code machine (traduit côté UI) ; `detail` est une donnée (titre produit, montant…).

export async function notify(admin: any, userId: string | null | undefined, type: string, detail = ""): Promise<void> {
  if (!userId) return;
  try {
    await admin.from("notifications").insert({ user_id: userId, type, body: detail });
  } catch {
    /* on ignore : une notification qui échoue ne doit pas casser l'opération */
  }
}

// Propriétaire d'une boutique.
export async function storeOwnerId(admin: any, storeId: string | null | undefined): Promise<string | null> {
  if (!storeId) return null;
  const { data } = await admin.from("stores").select("owner_id").eq("id", storeId).maybeSingle();
  return data?.owner_id ?? null;
}

// Propriétaire (vendeur) d'un produit.
export async function productOwnerId(admin: any, productId: string | null | undefined): Promise<string | null> {
  if (!productId) return null;
  const { data } = await admin.from("products").select("store_id").eq("id", productId).maybeSingle();
  return storeOwnerId(admin, data?.store_id);
}
