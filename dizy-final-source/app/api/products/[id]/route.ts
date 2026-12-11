import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { toApiProduct, normalizeTiers, PRODUCT_SELECT } from "@/lib/server/products";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// Vérifie que l'utilisateur connecté possède ce produit (ou est admin). Renvoie le produit, sinon null.
async function ownedProduct(admin: any, productId: string, user: any): Promise<any | null> {
  const { data: prod } = await admin.from("products").select("id,store_id,status").eq("id", productId).maybeSingle();
  if (!prod) return null;
  if (user.role === "ADMIN") return prod;
  const { data: store } = await admin.from("stores").select("owner_id").eq("id", prod.store_id).maybeSingle();
  return store?.owner_id === user.id ? prod : null;
}

// GET /api/products/[id] → un produit APPROVED (page produit publique).
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("id", params.id)
      .eq("status", "APPROVED")
      .maybeSingle();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    const p = toApiProduct(data);
    // Produit d'une boutique suspendue → masqué du public.
    if (p.storeStatus === "SUSPENDED") return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ product: p });
  } catch (e) {
    return serverError(e);
  }
}

// PATCH /api/products/[id] → le vendeur modifie son produit (titre, prix, description, catégorie).
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const admin = createAdminClient();
    const prod = await ownedProduct(admin, params.id, user);
    if (!prod) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    const body = await req.json().catch(() => null);
    const patch: Record<string, any> = { updated_at: new Date().toISOString() };
    if (body?.title !== undefined) {
      const title = String(body.title).trim();
      if (!title || title.length > 120) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
      patch.title = title;
    }
    if (body?.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
      patch.price = price;
    }
    if (body?.description !== undefined) patch.description = body.description ? String(body.description).trim() : null;
    if (body?.categoryKey !== undefined) {
      const { data: cat } = await admin.from("categories").select("id").eq("slug", String(body.categoryKey)).maybeSingle();
      if (cat) patch.category_id = cat.id;
    }
    // Remplacement des médias / du livrable (optionnel : seulement si fournis).
    if (Array.isArray(body?.images) && body.images.length) {
      patch.preview_urls = body.images.map((x: any) => String(x)).filter(Boolean).slice(0, 8);
    }
    if (body?.videoUrl !== undefined) patch.video_url = body.videoUrl ? String(body.videoUrl).trim() : null;
    if (body?.fileUrl !== undefined && String(body.fileUrl).trim()) patch.file_path = String(body.fileUrl).trim();
    // Champs « pro »
    if (body?.fileFormat !== undefined) patch.file_format = body.fileFormat ? String(body.fileFormat).trim().slice(0, 40) : null;
    if (body?.fileSize !== undefined) patch.file_size = body.fileSize ? String(body.fileSize).trim().slice(0, 40) : null;
    if (body?.license !== undefined) patch.license = body.license ? String(body.license).trim().slice(0, 400) : null;
    if (body?.sampleUrl !== undefined) patch.sample_url = body.sampleUrl ? String(body.sampleUrl).trim().slice(0, 500) : null;
    if (Array.isArray(body?.tags)) patch.tags = body.tags.map((x: any) => String(x).trim().slice(0, 30)).filter(Boolean).slice(0, 10);
    if (Array.isArray(body?.faq)) patch.faq = body.faq.map((f: any) => ({ q: String(f?.q ?? "").trim().slice(0, 160), a: String(f?.a ?? "").trim().slice(0, 600) })).filter((f: any) => f.q && f.a).slice(0, 12);
    if (Array.isArray(body?.tiers)) patch.tiers = normalizeTiers(body.tiers);
    if (body?.pwywMin !== undefined) {
      patch.pwyw_min = body.pwywMin === null || body.pwywMin === "" ? null : Math.max(0, Math.round(Number(body.pwywMin)));
    }

    const { error } = await admin.from("products").update(patch).eq("id", params.id);
    if (error) return NextResponse.json({ error: "UPDATE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

// DELETE /api/products/[id] → supprime le produit ; s'il a des ventes (FK), le retire du catalogue (REJECTED).
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const admin = createAdminClient();
    const prod = await ownedProduct(admin, params.id, user);
    if (!prod) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    // A-t-il des ventes ? (order_items réfère products sans cascade → suppression impossible)
    const { data: sold } = await admin.from("order_items").select("id").eq("product_id", params.id).limit(1);
    if ((sold ?? []).length > 0) {
      await admin.from("products").update({ status: "REJECTED", updated_at: new Date().toISOString() }).eq("id", params.id);
      return NextResponse.json({ ok: true, archived: true });
    }
    const { error } = await admin.from("products").delete().eq("id", params.id);
    if (error) return NextResponse.json({ error: "DELETE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, archived: false });
  } catch (e) {
    return serverError(e);
  }
}
