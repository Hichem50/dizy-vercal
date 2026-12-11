import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureCategories, toApiProduct, normalizeTiers, PRODUCT_SELECT } from "@/lib/server/products";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/products          → produits APPROVED (catalogue public)
// GET /api/products?mine=1   → produits de la boutique du vendeur connecté (tous statuts)
export async function GET(req: Request) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const url = new URL(req.url);
    const mine = url.searchParams.get("mine");
    const admin = createAdminClient();

    if (mine) {
      const user = await getCurrentUser();
      if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
      const { data: store } = await admin
        .from("stores")
        .select("id")
        .eq("owner_id", user.id)
        .maybeSingle();
      if (!store) return NextResponse.json({ products: [] });
      const { data, error } = await admin
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("store_id", store.id)
        .order("created_at", { ascending: false });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ products: (data ?? []).map(toApiProduct) });
    }

    const { data, error } = await admin
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "APPROVED")
      .order("created_at", { ascending: false })
      .limit(120);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    // Masquer les produits des boutiques suspendues.
    const list = (data ?? []).map(toApiProduct).filter((p) => p.storeStatus !== "SUSPENDED").slice(0, 60);
    return NextResponse.json({ products: list });
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/products → crée un produit pour le vendeur connecté.
export async function POST(req: Request) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SELLER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const title = String(body?.title ?? "").trim();
    const price = Number(body?.price);
    const categoryKey = body?.categoryKey ? String(body.categoryKey) : null;
    const description = body?.description ? String(body.description).trim() : null;
    const fileUrl = body?.fileUrl ? String(body.fileUrl).trim() : null;
    const images = Array.isArray(body?.images)
      ? body.images.map((x: any) => String(x)).filter(Boolean).slice(0, 8)
      : [];
    const videoUrl = body?.videoUrl ? String(body.videoUrl).trim() : null;
    // Champs « pro » (confiance & découverte)
    const fileFormat = body?.fileFormat ? String(body.fileFormat).trim().slice(0, 40) : null;
    const fileSize = body?.fileSize ? String(body.fileSize).trim().slice(0, 40) : null;
    const license = body?.license ? String(body.license).trim().slice(0, 400) : null;
    const tags = Array.isArray(body?.tags)
      ? body.tags.map((x: any) => String(x).trim().slice(0, 30)).filter(Boolean).slice(0, 10)
      : [];
    const faq = Array.isArray(body?.faq)
      ? body.faq.map((f: any) => ({ q: String(f?.q ?? "").trim().slice(0, 160), a: String(f?.a ?? "").trim().slice(0, 600) })).filter((f: any) => f.q && f.a).slice(0, 12)
      : [];
    const sampleUrl = body?.sampleUrl ? String(body.sampleUrl).trim().slice(0, 500) : null;
    const tiers = normalizeTiers(body?.tiers);
    // « payez ce que vous voulez » : prix minimum (null = désactivé). Ignoré si des paliers existent.
    const pwywRaw = body?.pwywMin;
    const pwywMin = pwywRaw === null || pwywRaw === undefined || pwywRaw === "" || tiers.length > 0
      ? null
      : Math.max(0, Math.round(Number(pwywRaw)));

    if (!title || title.length > 120 || !Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    // Un produit doit présenter au moins une image.
    if (images.length === 0) {
      return NextResponse.json({ error: "NO_IMAGES", message: "Ajoutez au moins une image du produit." }, { status: 400 });
    }

    const admin = createAdminClient();
    await ensureCategories(admin);

    // Trouver ou créer la boutique du vendeur.
    let { data: store } = await admin
      .from("stores")
      .select("id")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (!store) {
      const slug = "store-" + user.id.slice(0, 8);
      const name = user.fullName || user.email.split("@")[0] || "Ma boutique";
      const { data: created, error: sErr } = await admin
        .from("stores")
        .insert({ owner_id: user.id, name, slug, status: "PENDING" })
        .select("id")
        .single();
      if (sErr) {
        return NextResponse.json({ error: "STORE_CREATE_FAILED", message: sErr.message }, { status: 500 });
      }
      store = created;
    }

    // Publier exige un abonnement vendeur ACTIF (l'admin en est dispensé).
    // Sinon, l'espace vendeur (verrouillé côté interface) serait contournable via l'API directe.
    if (user.role !== "ADMIN") {
      const { data: sub } = await admin
        .from("subscriptions")
        .select("status,expires_at")
        .eq("store_id", store.id)
        .maybeSingle();
      const active = sub?.status === "ACTIVE" && (!sub.expires_at || new Date(sub.expires_at).getTime() > Date.now());
      if (!active) {
        return NextResponse.json(
          { error: "SUBSCRIPTION_REQUIRED", message: "Un abonnement vendeur actif est requis pour publier un produit." },
          { status: 403 }
        );
      }
    }

    let category_id: string | null = null;
    if (categoryKey) {
      const { data: cat } = await admin
        .from("categories")
        .select("id")
        .eq("slug", categoryKey)
        .maybeSingle();
      category_id = cat?.id ?? null;
    }

    // Le produit attend la validation de l'admin avant d'apparaître dans le catalogue.
    const { data: prod, error } = await admin
      .from("products")
      .insert({
        store_id: store.id,
        title,
        price: Math.round(price),
        description,
        category_id,
        file_path: fileUrl,
        preview_urls: images,
        video_url: videoUrl,
        file_format: fileFormat,
        file_size: fileSize,
        license,
        tags,
        faq,
        sample_url: sampleUrl,
        tiers,
        pwyw_min: Number.isFinite(pwywMin as number) ? pwywMin : null,
        status: "PENDING",
      })
      .select(PRODUCT_SELECT)
      .single();
    if (error) {
      return NextResponse.json({ error: "PRODUCT_CREATE_FAILED", message: error.message }, { status: 500 });
    }

    // Stock de clés de licence (optionnel) : une clé par ligne, livrée automatiquement à chaque vente.
    const keyLines = String(body?.keys ?? "").split("\n").map((s: string) => s.trim()).filter(Boolean).slice(0, 2000);
    if (keyLines.length > 0) {
      await admin.from("product_keys").insert(keyLines.map((k: string) => ({ product_id: prod.id, key_value: k.slice(0, 300) })));
    }

    return NextResponse.json({ ok: true, product: toApiProduct(prod) });
  } catch (e) {
    return serverError(e);
  }
}
