import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { applyCoupon } from "@/lib/server/coupons";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// POST /api/coupons/validate { productId, code, tierId? } → aperçu de la réduction (lecture seule).
// Réservé aux utilisateurs connectés : empêche le test automatisé de codes promo par des anonymes.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ valid: false }, { status: 401 });
    const body = await req.json().catch(() => null);
    const productId = String(body?.productId ?? "");
    const code = String(body?.code ?? "");
    const tierId = String(body?.tierId ?? "");
    if (!productId || !code) return NextResponse.json({ valid: false }, { status: 200 });

    const db = createAdminClient();
    const { data: product } = await db
      .from("products")
      .select("id,price,tiers,pwyw_min,store_id,status")
      .eq("id", productId)
      .eq("status", "APPROVED")
      .maybeSingle();
    if (!product) return NextResponse.json({ valid: false }, { status: 200 });

    const tiers = Array.isArray(product.tiers) ? product.tiers : [];
    let base = Math.round(Number(product.price));
    if (tiers.length > 0) {
      const chosen = tiers.find((t: any) => String(t?.id) === tierId) || tiers[0];
      base = Math.round(Number(chosen?.price ?? product.price));
    } else if (product.pwyw_min !== null && product.pwyw_min !== undefined) {
      const pwywMin = Math.max(0, Math.round(Number(product.pwyw_min)));
      const amount = Math.round(Number(body?.amount ?? 0));
      base = Math.max(pwywMin, Number.isFinite(amount) ? amount : pwywMin);
    }

    const cp = await applyCoupon(product.store_id, code, base);
    if (!cp.code || cp.discount <= 0) return NextResponse.json({ valid: false });
    return NextResponse.json({ valid: true, discount: cp.discount, base, final: base - cp.discount });
  } catch (err) {
    return serverError(err);
  }
}
