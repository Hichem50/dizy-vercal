"use client";

import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { Cover } from "@/components/Cover";
import { CATS, PRODUCTS } from "@/lib/data";

// Un produit prêt à afficher (réel, venu de l'API) ou, à défaut, un exemple via `id`.
export type CardProduct = {
  id: string;
  title: string;
  price: number;
  catIndex: number;
  storeName?: string | null;
  storeVerified?: boolean;
  rating?: number;
  ratingCount?: number;
  image?: string | null;
};

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className={i < full ? "on" : ""}>
          <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 18l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" />
        </svg>
      ))}
    </span>
  );
}

export function ProductCard({ id, product }: { id?: string; product?: CardProduct }) {
  const { lang, t, money } = useLang();

  let pid: string, name: string, catIndex: number, price: number;
  let shop: string, verified: boolean, rating: number | undefined, ratingCount: number | undefined, image: string | null | undefined;

  if (product) {
    pid = product.id; name = product.title; catIndex = product.catIndex; price = product.price;
    shop = product.storeName ?? (lang === "ar" ? "متجر" : "Boutique");
    verified = Boolean(product.storeVerified);
    rating = product.rating; ratingCount = product.ratingCount; image = product.image;
  } else {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return null;
    pid = p.id; name = lang === "ar" ? p.ar : p.fr; catIndex = p.cat; price = p.price;
    shop = p.shop; verified = true; rating = p.rating; ratingCount = p.ratingCount; image = undefined;
  }

  const catLabel = CATS[catIndex] ? (lang === "ar" ? CATS[catIndex].ar : CATS[catIndex].fr) : "";
  const href = `/product/${pid}`;

  return (
    <article className="card pc">
      <Link href={href} className="pcover" aria-label={name}>
        {image ? <img src={image} alt={name} loading="lazy" /> : <Cover cat={catIndex} h={160} />}
        {catLabel ? <span className="pcat">{catLabel}</span> : null}
      </Link>
      <h3><Link href={href}>{name}</Link></h3>
      <span className="pshop">
        {shop}
        {verified ? (
          <svg className="vtick" viewBox="0 0 24 24" aria-label={lang === "ar" ? "بائع موثّق" : "Vendeur vérifié"}>
            <path d="M12 1.5l2 1.2 2.3-.4 1.1 2 2 1.1-.4 2.3 1.2 2-1.2 2 .4 2.3-2 1.1-1.1 2-2.3-.4-2 1.2-2-1.2-2.3.4-1.1-2-2-1.1.4-2.3-1.2-2 1.2-2-.4-2.3 2-1.1 1.1-2 2.3.4z" fill="var(--pri)" />
            <path d="M8.5 12.2l2.3 2.3 4.5-4.7" fill="none" stroke="#F3EEE3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </span>
      {typeof rating === "number" ? (
        <span className="prate">
          <Stars value={rating} />
          <b>{rating.toFixed(1)}</b>
          {ratingCount ? <small>({ratingCount})</small> : null}
        </span>
      ) : null}
      <div className="row prow">
        <span className="pr">{money(price)}</span>
        <Link className="btn o s" href={href}>{t.view}</Link>
      </div>
    </article>
  );
}
