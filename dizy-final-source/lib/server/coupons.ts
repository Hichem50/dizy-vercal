// Logique des coupons de réduction (côté serveur — le montant est toujours recalculé ici).
import { createAdminClient } from "@/lib/supabase/admin";

export type CouponResult = { discount: number; couponId: string | null; code: string | null };

// Calcule la réduction d'un coupon pour une boutique donnée sur un montant de base.
// Renvoie 0 si le code est absent, inconnu, inactif, expiré ou épuisé.
export async function applyCoupon(storeId: string | null | undefined, rawCode: unknown, base: number): Promise<CouponResult> {
  const none: CouponResult = { discount: 0, couponId: null, code: null };
  const code = String(rawCode ?? "").trim().toUpperCase();
  if (!code || !storeId) return none;
  try {
    const db = createAdminClient();
    const { data } = await db
      .from("coupons")
      .select("id,kind,value,active,max_uses,used_count,expires_at")
      .eq("store_id", storeId)
      .eq("code", code)
      .maybeSingle();
    if (!data || !data.active) return none;
    if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) return none;
    if (data.max_uses != null && Number(data.used_count) >= Number(data.max_uses)) return none;

    let discount = data.kind === "PERCENT"
      ? Math.round((base * Number(data.value)) / 100)
      : Math.round(Number(data.value));
    discount = Math.max(0, Math.min(discount, base)); // jamais plus que le total
    if (discount <= 0) return none;
    return { discount, couponId: data.id, code };
  } catch {
    return none;
  }
}

// Incrémente le compteur d'utilisation après une commande (best-effort).
export async function bumpCouponUse(couponId: string | null): Promise<void> {
  if (!couponId) return;
  try {
    const db = createAdminClient();
    const { data } = await db.from("coupons").select("used_count").eq("id", couponId).maybeSingle();
    if (data) await db.from("coupons").update({ used_count: Number(data.used_count) + 1 }).eq("id", couponId);
  } catch {
    /* ignore */
  }
}
