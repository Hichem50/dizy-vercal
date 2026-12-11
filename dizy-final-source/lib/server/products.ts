// Helpers serveur pour les produits (lecture via API, jamais depuis le navigateur).
import { CATS } from "@/lib/data";

// Champs renvoyés par l'API produit (avec boutique + catégorie).
export const PRODUCT_SELECT =
  "id,title,price,description,status,preview_urls,video_url,created_at,updated_at,sales_count,file_format,file_size,license,tags,faq,sample_url,tiers,pwyw_min,stores(name,slug,status,verified),categories(slug)";

export type FaqItem = { q: string; a: string };
export type Tier = { id: string; name: string; price: number; license: string | null };

export type ApiProduct = {
  id: string;
  title: string;
  price: number;
  description: string | null;
  status: string;
  catKey: string | null;
  storeName: string | null;
  storeSlug: string | null;
  storeStatus: string | null;
  storeVerified: boolean;
  images: string[];
  videoUrl: string | null;
  // champs « pro » (confiance & découverte)
  fileFormat: string | null;
  fileSize: string | null;
  license: string | null;
  tags: string[];
  faq: FaqItem[];
  sampleUrl: string | null;
  salesCount: number;
  updatedAt: string | null;
  tiers: Tier[];
  // « payez ce que vous voulez » : prix minimum fixé par le vendeur (null = désactivé).
  pwywMin: number | null;
};

export function toApiProduct(row: any): ApiProduct {
  const store = Array.isArray(row.stores) ? row.stores[0] : row.stores;
  const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  const faqRaw = Array.isArray(row.faq) ? row.faq : [];
  return {
    id: row.id,
    title: row.title,
    price: row.price,
    description: row.description ?? null,
    status: row.status,
    catKey: cat?.slug ?? null,
    storeName: store?.name ?? null,
    storeSlug: store?.slug ?? null,
    storeStatus: store?.status ?? null,
    storeVerified: Boolean(store?.verified),
    images: Array.isArray(row.preview_urls) ? row.preview_urls : [],
    videoUrl: row.video_url ?? null,
    fileFormat: row.file_format ?? null,
    fileSize: row.file_size ?? null,
    license: row.license ?? null,
    tags: Array.isArray(row.tags) ? row.tags : [],
    faq: faqRaw.map((f: any) => ({ q: String(f?.q ?? ""), a: String(f?.a ?? "") })).filter((f: FaqItem) => f.q || f.a).slice(0, 12),
    sampleUrl: row.sample_url ?? null,
    salesCount: Number(row.sales_count ?? 0),
    updatedAt: row.updated_at ?? null,
    tiers: Array.isArray(row.tiers)
      ? row.tiers
          .map((t: any) => ({ id: String(t?.id ?? ""), name: String(t?.name ?? "").trim(), price: Math.round(Number(t?.price ?? 0)), license: t?.license ? String(t.license) : null }))
          .filter((t: Tier) => t.id && t.name && Number.isFinite(t.price) && t.price >= 0)
          .slice(0, 6)
      : [],
    pwywMin: row.pwyw_min == null ? null : Math.max(0, Math.round(Number(row.pwyw_min))),
  };
}

// Normalise une liste de paliers reçue du vendeur (assigne un id stable).
export function normalizeTiers(raw: any): Tier[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((t: any, i: number) => ({
      id: String(t?.id || `t${i + 1}`),
      name: String(t?.name ?? "").trim().slice(0, 60),
      price: Math.round(Number(t?.price ?? 0)),
      license: t?.license ? String(t.license).trim().slice(0, 200) : null,
    }))
    .filter((t: Tier) => t.name && Number.isFinite(t.price) && t.price >= 0)
    .slice(0, 6);
}

// Insère les 7 catégories de base si elles n'existent pas (idempotent).
export async function ensureCategories(admin: any) {
  const rows = CATS.map((c) => ({ name_fr: c.fr, name_ar: c.ar, slug: c.key }));
  await admin.from("categories").upsert(rows, { onConflict: "slug" });
}
