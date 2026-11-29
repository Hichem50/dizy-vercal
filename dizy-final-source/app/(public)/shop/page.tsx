"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { Cover } from "@/components/Cover";
import { ProductCard, type CardProduct } from "@/components/ProductCard";
import { CATS } from "@/lib/data";

function catIndexOf(key: string | null) {
  const i = CATS.findIndex((c) => c.key === key);
  return i < 0 ? 0 : i;
}

type Head = { name: string; slug: string; description: string | null };

export default function ShopPage() {
  const { lang, t } = useLang();
  const [loading, setLoading] = useState(true);
  const [isSeller, setIsSeller] = useState(false);
  const [head, setHead] = useState<Head | null>(null);
  const [products, setProducts] = useState<CardProduct[]>([]);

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
          setHead(st && st.name ? { name: st.name, slug: st.slug || "", description: st.description ?? null } : null);
          const list: CardProduct[] = (p?.products ?? [])
            .filter((x: any) => x.status === "APPROVED")
            .map((x: any) => ({ id: x.id, title: x.title, price: x.price, catIndex: catIndexOf(x.catKey), storeName: x.storeName }));
          setProducts(list);
        } else {
          // Vitrine publique : tous les produits réels approuvés.
          const p = await fetch("/api/products").then((r) => r.json()).catch(() => null);
          if (!on) return;
          const list: CardProduct[] = (p?.products ?? []).map((x: any) => ({
            id: x.id, title: x.title, price: x.price, catIndex: catIndexOf(x.catKey), storeName: x.storeName,
          }));
          setProducts(list);
        }
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, []);

  if (loading) return <p className="note">…</p>;

  const title = head
    ? head.name
    : lang === "ar" ? "متجر Dizy" : "Boutique Dizy";
  const sub = head
    ? `dizy.store/${head.slug}`
    : "dizy.store";

  return (
    <>
      <div className="card" style={{ padding: 0, overflow: "hidden", gap: 0 }}>
        <Cover cat={0} h={160} />
        <div style={{ padding: "16px 20px" }}>
          <h1>{title}</h1>
          <span className="k" dir="ltr">{sub}</span>
          {head?.description ? <p className="note" style={{ marginTop: 10 }}>{head.description}</p> : null}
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
