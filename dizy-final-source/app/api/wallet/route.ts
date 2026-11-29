import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";
import { computeWallet } from "@/lib/server/wallet";
import { PLATFORM_COMMISSION_RATE, MIN_WITHDRAWAL } from "@/lib/config";

export const dynamic = "force-dynamic";

// GET /api/wallet → solde du vendeur connecté : gains, commission, retiré, disponible + historique.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    if (user.role !== "SELLER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    const admin = createAdminClient();
    const { data: store } = await admin.from("stores").select("id").eq("owner_id", user.id).maybeSingle();
    if (!store) {
      return NextResponse.json({
        gross: 0, commission: 0, net: 0, withdrawn: 0, pending: 0, available: 0,
        rate: PLATFORM_COMMISSION_RATE, min: MIN_WITHDRAWAL, payouts: [],
      });
    }
    return NextResponse.json(await computeWallet(admin, store.id));
  } catch (err) {
    return serverError(err);
  }
}
