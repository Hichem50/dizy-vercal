"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { Cover } from "@/components/Cover";
import { ProductCard, type CardProduct } from "@/components/ProductCard";
import { CATS } from "@/lib/data";
import { SkeletonGrid } from "@/components/Skeleton";

function catIndexOf(key: string | null) {
  const i = CATS.findIndex((c) => c.key === key);
  return i < 0 ? 0 : i;
}

type Head = { name: string; slug: string; description: string | null; logoUrl: string | null; bannerUrl: string | null };

export default function ShopPage() {
  const { lang, t } = useLang();
  const [loading, setLoading] = useState(true);
  const [isSeller, setIsSeller] = useState(false);
  const [head, setHead] = useState<Head | null>(null);
  const [products, setProducts] = useState<CardProduct[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const me = await fetch("/api/me").then((r) => r.json()).catch(() => null);
        const role = me?.user?.role;
        const seller = role === "SELLER" || role === "ADMIN";
        if (!on) return;
        setIsSeller(seller);

        if (seller) {
          // Vue vendeur : sa propre boutique réelle + ses produits publiés.
          const [s, p] = await Promise.all([
            fetch("/api/store").then((r) => r.json()).catch(() => null),
            fetch("/api/products?mine=1").then((r) => r.json()).catch(() => null),
          ]);
          if (!on) return;
          const st = s?.store;
          setHead(st && st.name ? { name: st.name, slug: st.slug || "", description: st.description ?? null, logoUrl: st.logo_url ?? null, bannerUrl: st.banner_url ?? null } : null);
          const list: CardProduct[] = (p?.products ?? [])
            .filter((x: any) => x.status === "APPROVED")
            .map((x: any) => ({ id: x.id, title: x.title, price: x.price, catIndex: catIndexOf(x.catKey), storeName: x.storeName, image: x.images?.[0] ?? null }));
          setProducts(list);
        } else {
          // Vitrine publique : tous les produits réels approuvés.
          const p = await fetch("/api/products").then((r) => r.json()).catch(() => null);
          if (!on) return;
          const list: CardProduct[] = (p?.products ?? []).map((x: any) => ({
            id: x.id, title: x.title, price: x.price, catIndex: catIndexOf(x.catKey), storeName: x.storeName, image: x.images?.[0] ?? null,
          }));
          setProducts(list);
        }
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, []);

  if (loading) return <SkeletonGrid cards={8} />;

  const title = head
    ? head.name
    : lang === "ar" ? "متجر Dizy" : "Boutique Dizy";
  const publicPath = head ? `dizy.store/boutique/${head.slug}` : "dizy.store";

  async function copyLink() {
    if (!head) return;
    const url = `${location.origin}/boutique/${head.slug}`;
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <div className="card" style={{ padding: 0, overflow: "hidden", gap: 0 }}>
        {head?.bannerUrl
          ? <div className="cover" style={{ height: 160 }}><img src={head.bannerUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
          : <Cover cat={0} h={160} />}
        <div style={{ padding: "16px 20px", display: "flex", gap: 16, alignItems: "flex-start" }}>
          {head?.logoUrl
            ? <img src={head.logoUrl} alt="" style={{ width: 64, height: 64, flex: "none", borderRadius: 14, objectFit: "cover", border: "1px solid var(--bd)", marginTop: -44, background: "#fff" }} />
            : null}
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1>{title}</h1>
            <span className="k" dir="ltr">{publicPath}</span>
            {head?.description ? <p className="note" style={{ marginTop: 10 }}>{head.description}</p> : null}
            {isSeller && head ? (
              <div className="row" style={{ justifyContent: "flex-start", gap: 8, marginTop: 12 }}>
                <Link className="btn o s" href={`/boutique/${head.slug}`}>{lang === "ar" ? "عرض متجري العام" : "Voir ma boutique publique"}</Link>
                <button className="btn s" type="button" onClick={copyLink}>{copied ? (lang === "ar" ? "تم النسخ ✓" : "Copié ✓") : (lang === "ar" ? "انسخ رابط متجري" : "Copier le lien de ma boutique")}</button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {products.length > 0 ? (
        <div className="grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : isSeller ? (
        <div className="empty">
          <b>{lang === "ar" ? "لا توجد منتجات منشورة بعد" : "Aucun produit publié pour l'instant"}</b>
          <p className="note">{lang === "ar" ? "أضف منتجاتك من لوحة التحكم، وستظهر هنا بعد موافقة الإدارة." : "Ajoutez vos produits depuis le tableau de bord ; ils apparaîtront ici après validation."}</p>
          <Link className="btn" href="/dashboard">{lang === "ar" ? "لوحة التحكم" : "Tableau de bord"}</Link>
        </div>
      ) : (
        <div className="empty">
          <b>{lang === "ar" ? "لا توجد منتجات بعد" : "Aucun produit pour l'instant"}</b>
          <Link className="btn" href="/catalogue">{t.nav[1]}</Link>
        </div>
      )}
    </>
  );
}
