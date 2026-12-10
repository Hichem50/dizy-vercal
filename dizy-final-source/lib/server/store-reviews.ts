// Logique des avis de boutique (côté serveur uniquement).
import { createAdminClient } from "@/lib/supabase/admin";

// Prénom / premier mot du nom, pour l'affichage public (jamais l'email).
export function firstName(full: string | null | undefined): string {
  const s = String(full ?? "").trim();
  if (!s) return "";
  return s.split(/\s+/)[0].slice(0, 24);
}

// Vrai si l'utilisateur a RÉELLEMENT acheté (commande PAID) un produit de cette boutique.
// C'est la « porte » du statut acheteur vérifié.
export async function hasPurchasedFromStore(buyerId: string, storeId: string): Promise<boolean> {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("order_items")
      .select("id, products!inner(store_id), orders!inner(buyer_id,status)")
      .eq("products.store_id", storeId)
      .eq("orders.buyer_id", buyerId)
      .eq("orders.status", "PAID")
      .limit(1);
    if (error) return false;
    return Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
}

// Résout une boutique par slug → { id, owner_id } (ou null).
export async function storeBySlug(slug: string): Promise<{ id: string; ownerId: string; name: string } | null> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("stores")
      .select("id, owner_id, name, status")
      .eq("slug", slug)
      .maybeSingle();
    if (!data || data.status === "SUSPENDED") return null;
    return { id: data.id, ownerId: data.owner_id, name: data.name };
  } catch {
    return null;
  }
}

// Agrégat public : moyenne (1 décimale) + nombre d'avis visibles.
export async function storeRatingSummary(storeId: string): Promise<{ average: number; count: number }> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("store_reviews")
      .select("rating")
      .eq("store_id", storeId)
      .eq("hidden", false);
    const ratings = (data ?? []).map((r: any) => r.rating as number);
    const count = ratings.length;
    const average = count ? Math.round((ratings.reduce((a, b) => a + b, 0) / count) * 10) / 10 : 0;
    return { average, count };
  } catch {
    return { average: 0, count: 0 };
  }
}
