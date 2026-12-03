import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { toApiProduct, PRODUCT_SELECT } from "@/lib/server/products";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/stores/[slug] → boutique publique (habillage) + ses produits APPROVED.
export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const admin = createAdminClient();
    const { data: store } = await admin
      .from("stores")
      .select("id,name,slug,description,logo_url,banner_url,status,verified")
      .eq("slug", params.slug)
      .maybeSingle();
    if (!store || store.status === "SUSPENDED") return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    const { data: products } = await admin
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("store_id", store.id)
      .eq("status", "APPROVED")
      .order("created_at", { ascending: false })
      .limit(60);

    return NextResponse.json({
      store: {
        name: store.name,
        slug: store.slug,
        description: store.description ?? null,
        logoUrl: store.logo_url ?? null,
        bannerUrl: store.banner_url ?? null,
        verified: Boolean(store.verified),
      },
      products: (products ?? []).map(toApiProduct),
    });
  } catch (err) {
    return serverError(err);
  }
}
