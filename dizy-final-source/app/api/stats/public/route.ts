import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/stats/public → chiffres publics pour la page d'accueil
// (nombre de produits approuvés, vendeurs vérifiés, et compte par catégorie).
export async function GET() {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const admin = createAdminClient();

    // Produits approuvés (on exclut les boutiques suspendues) + leur catégorie.
    const { data: prods } = await admin
      .from("products")
      .select("id,status,categories(slug),stores(status)")
      .eq("status", "APPROVED")
      .limit(2000);

    const byCat: Record<string, number> = {};
    let products = 0;
    for (const row of prods ?? []) {
      const store = Array.isArray((row as any).stores) ? (row as any).stores[0] : (row as any).stores;
      if (store?.status === "SUSPENDED") continue;
      const cat = Array.isArray((row as any).categories) ? (row as any).categories[0] : (row as any).categories;
      products++;
      const key = cat?.slug as string | undefined;
      if (key) byCat[key] = (byCat[key] ?? 0) + 1;
    }

    // Vendeurs vérifiés (boutiques vérifiées, non suspendues).
    const { count: verifiedSellers } = await admin
      .from("stores")
      .select("id", { count: "exact", head: true })
      .eq("verified", true)
      .neq("status", "SUSPENDED");

    return NextResponse.json({
      products,
      verifiedSellers: verifiedSellers ?? 0,
      byCat,
    });
  } catch (e) {
    return serverError(e);
  }
}
