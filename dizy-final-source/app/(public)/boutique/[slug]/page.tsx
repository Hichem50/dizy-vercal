"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { Cover } from "@/components/Cover";
import { ProductCard, type CardProduct } from "@/components/ProductCard";
import { VerifiedBadge } from "@/components/VerifiedBadge";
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

  if (state === "loading") return <p className="note">…</p>;
  if (state === "notfound" || !store)
    return <div className="empty"><b>{lang === "ar" ? "المتجر غير موجود" : "Boutique introuvable"}</b><Link className="btn" href="/catalogue">{t.nav[1]}</Link></div>;

  return (
    <>
      <div className="card" style={{ padding: 0, overflow: "hidden", gap: 0 }}>
        {store.bannerUrl
          ? <div className="cover" style={{ height: 180 }}><img src={store.bannerUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
          : <Cover cat={0} h={180} />}
        <div style={{ padding: "16px 20px", display: "flex", gap: 16, alignItems: "center" }}>
          {store.logoUrl
            ? <img src={store.logoUrl} alt="" style={{ width: 64, height: 64, flex: "none", borderRadius: 14, objectFit: "cover", border: "1px solid var(--bd)", marginTop: -44, background: "#fff" }} />
            : null}
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0 }}>{store.name}</h1>
            {store.verified ? <div style={{ marginTop: 6 }}><VerifiedBadge /></div> : null}
            <span className="k" dir="ltr" style={{ display: "block", marginTop: 6 }}>dizy.store/boutique/{store.slug}</span>
            {store.description ? <p className="note" style={{ marginTop: 8 }}>{store.description}</p> : null}
          </div>
        </div>
      </div>

      {products.length > 0 ? (
        <div className="grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="empty"><b>{lang === "ar" ? "لا توجد منتجات بعد في هذا المتجر" : "Aucun produit dans cette boutique pour l'instant"}</b></div>
      )}
    </>
  );
}
