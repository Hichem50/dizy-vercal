import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { toApiProduct, PRODUCT_SELECT } from "@/lib/server/products";
import { notify, storeOwnerId } from "@/lib/server/notify";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/admin/products → produits en attente de validation.
export async function GET() {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = createAdminClient();
    const { data, error } = await db
      .from("products")
      .select(PRODUCT_SELECT + ",file_path,store_id")
      .eq("status", "PENDING")
      .order("created_at", { ascending: true });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Pour chaque produit en attente : on expose le livrable (lien externe, ou lien signé
    // temporaire vers le fichier privé) pour que l'admin vérifie que le produit est réel.
    const products = await Promise.all((data ?? []).map(async (row: any) => {
      const api = toApiProduct(row);
      let fileUrl: string | null = null;
      let fileIsExternal = false;
      if (row.file_path) {
        if (/^https?:\/\//i.test(row.file_path)) { fileUrl = row.file_path; fileIsExternal = true; }
        else {
          const { data: signed } = await db.storage.from("product-files").createSignedUrl(row.file_path, 600);
          fileUrl = signed?.signedUrl ?? null;
        }
      }
      return {
        id: api.id, title: api.title, price: api.price, storeName: api.storeName,
        storeId: row.store_id, catKey: api.catKey, description: api.description ?? null,
        previewUrls: api.images ?? [], videoUrl: api.videoUrl ?? null,
        fileUrl, fileIsExternal, hasFile: Boolean(row.file_path),
      };
    }));
    return NextResponse.json({ products });
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/admin/products → { id, action: "approve" | "reject" }
export async function POST(req: Request) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const action = String(body?.action ?? "");
    if (!id || (action !== "approve" && action !== "reject")) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    const db = createAdminClient();
    const status = action === "approve" ? "APPROVED" : "REJECTED";
    const { data: prod } = await db.from("products").select("title,store_id").eq("id", id).maybeSingle();
    const { error } = await db
      .from("products")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const ownerId = await storeOwnerId(db, prod?.store_id);
    await notify(db, ownerId, action === "approve" ? "PRODUCT_APPROVED" : "PRODUCT_REJECTED", prod?.title ?? "");
    return NextResponse.json({ ok: true, status });
  } catch (e) {
    return serverError(e);
  }
}
