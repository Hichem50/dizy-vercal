"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { Cover } from "@/components/Cover";
import { ProductCard, type CardProduct } from "@/components/ProductCard";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { StoreReviews, RatingSticker, type ReviewsData } from "@/components/StoreReviews";
import { CATS } from "@/lib/data";

function catIndexOf(key: string | null) {
  const i = CATS.findIndex((c) => c.key === key);
  return i < 0 ? 0 : i;
}

type Store = { name: string; slug: string; description: string | null; logoUrl: string | null; bannerUrl: string | null; verified?: boolean };

export default function BoutiquePage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLang();
  const [state, setState] = useState<"loading" | "notfound" | "ok">("loading");
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<CardProduct[]>([]);
  const [rev, setRev] = useState<ReviewsData | null>(null);

  function loadRev() {
    fetch(`/api/stores/${slug}/reviews`).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setRev(d); }).catch(() => {});
  }
  useEffect(loadRev, [slug]);

  useEffect(() => {
    let on = true;
    fetch(`/api/stores/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!on) return;
        if (!d?.store) { setState("notfound"); return; }
        setStore(d.store);
        setProducts((d.products ?? []).map((p: any) => ({
          id: p.id, title: p.title, price: p.price, catIndex: catIndexOf(p.catKey),
          storeName: p.storeName, image: p.images?.[0] ?? null,
        })));
        setState("ok");
      })
      .catch(() => { if (on) setState("notfound"); });
    return () => { on = false; };
  }, [slug]);

  if (state === "loading")
    return (
      <>
        <div className="card" style={{ padding: 0, overflow: "hidden", gap: 0 }}>
          <div className="sk" style={{ height: 180, borderRadius: 0 }} />
          <div style={{ padding: "16px 20px", display: "flex", gap: 16, alignItems: "center" }}>
            <div className="sk" style={{ width: 64, height: 64, borderRadius: 14, marginTop: -44, flex: "none" }} />
            <div style={{ flex: 1 }}>
              <div className="sk sk-l" style={{ width: 200, height: 22 }} />
              <div className="sk sk-l" style={{ width: 260, height: 12, marginTop: 10 }} />
            </div>
          </div>
        </div>
        <div className="grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card pc">
              <div className="pcover sk" />
              <div className="sk sk-l" style={{ width: "90%" }} />
              <div className="sk sk-l" style={{ width: "55%" }} />
            </div>
          ))}
        </div>
      </>
    );
  if (state === "notfound" || !store)
    return <div className="empty"><b>{lang === "ar" ? "المتجر غير موجود" : "Boutique introuvable"}</b><Link className="btn" href="/catalogue">{t.nav[1]}</Link></div>;

  return (
    <>
      <div className="card shop-hd" style={{ padding: 0, overflow: "hidden", gap: 0 }}>
        {store.bannerUrl
          ? <div className="cover" style={{ height: 190 }}><img src={store.bannerUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
          : <Cover cat={0} h={190} />}
        <div className="shop-id">
          {store.logoUrl
            ? <img className="shop-logo" src={store.logoUrl} alt="" />
            : <div className="shop-logo shop-logo-ph">{store.name.slice(0, 1).toUpperCase()}</div>}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="shop-name">
              <h1 style={{ margin: 0 }}>{store.name}</h1>
              {store.verified ? <VerifiedBadge /> : null}
            </div>
            <div className="shop-meta">
              <span className="seller-badge"><span className="st">★</span> {lang === "ar" ? "بائع على ديزي" : "Vendeur sur Dizy"}</span>
              {rev ? <RatingSticker average={rev.average} count={rev.count} /> : null}
              <span className="chip mu">{products.length} {lang === "ar" ? (products.length === 1 ? "منتج" : "منتجات") : (products.length === 1 ? "produit" : "produits")}</span>
              <span className="k" dir="ltr">dizy.store/boutique/{store.slug}</span>
            </div>
            {store.description ? <p className="note" style={{ marginTop: 10 }}>{store.description}</p> : null}
          </div>
        </div>
      </div>

      <StoreReviews slug={store.slug} data={rev} onReload={loadRev} />

      {products.length > 0 ? (
        <div className="grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="empty">
          <svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 9l1-5h16l1 5M4 9h16v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9zM9 13h6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <b>{lang === "ar" ? "لا توجد منتجات بعد في هذا المتجر" : "Aucun produit dans cette boutique pour l'instant"}</b>
          <span>{lang === "ar" ? "عُد قريبًا — البائع يجهّز أول منتجاته." : "Revenez bientôt — le vendeur prépare ses produits."}</span>
        </div>
      )}

      <div className="store-cta">
        <div className="store-cta-tx">
          <h2>{lang === "ar" ? `أعجبك متجر ${store.name}؟` : `La boutique ${store.name} vous plaît ?`}</h2>
          <p>{lang === "ar" ? "افتح متجرك أنت أيضًا على ديزي، وابدأ البيع اليوم." : "Ouvrez votre boutique sur Dizy et commencez à vendre dès aujourd'hui."}</p>
        </div>
        <Link className="btn" href="/register">{lang === "ar" ? "افتح متجرك" : "Ouvrir ma boutique"}</Link>
      </div>
    </>
  );
}
