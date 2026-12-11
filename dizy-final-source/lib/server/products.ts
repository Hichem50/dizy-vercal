// Helpers serveur pour les produits (lecture via API, jamais depuis le navigateur).
import { CATS } from "@/lib/data";

// Champs renvoyés par l'API produit (avec boutique + catégorie).
export const PRODUCT_SELECT =
  "id,title,price,description,status,preview_urls,video_url,created_at,updated_at,sales_count,file_format,file_size,license,tags,faq,sample_url,stores(name,slug,status,verified),categories(slug)";

export type FaqItem = { q: string; a: string };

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
  };
}

// Insère les 7 catégories de base si elles n'existent pas (idempotent).
export async function ensureCategories(admin: any) {
  const rows = CATS.map((c) => ({ name_fr: c.fr, name_ar: c.ar, slug: c.key }));
  await admin.from("categories").upsert(rows, { onConflict: "slug" });
}
