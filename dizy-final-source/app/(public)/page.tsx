"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { ProductCard, type CardProduct } from "@/components/ProductCard";
import { Cover } from "@/components/Cover";
import { CATS } from "@/lib/data";

const CAT_INDEX: Record<string, number> = Object.fromEntries(CATS.map((c, i) => [c.key, i]));
const toCard = (p: any): CardProduct => ({
  id: p.id,
  title: p.title,
  price: p.price,
  catIndex: CAT_INDEX[p.catKey as string] ?? 0,
  storeName: p.storeName ?? null,
  storeVerified: Boolean(p.storeVerified),
  image: Array.isArray(p.images) && p.images[0] ? p.images[0] : null,
});

export default function Home() {
  const { lang, t } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [q, setQ] = useState("");

  function glow(e: React.PointerEvent) {
    const el = titleRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  }
  const [cat, setCat] = useState(-1);
  const [stats, setStats] = useState<{ products: number; verifiedSellers: number; byCat: Record<string, number> } | null>(null);
  const [prods, setProds] = useState<CardProduct[] | null>(null); // produits réels (catalogue)
  const [best, setBest] = useState<CardProduct[]>([]); // les plus vendus

  useEffect(() => {
    let on = true;
    fetch("/api/stats/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (on && d && typeof d.products === "number") setStats(d); })
      .catch(() => {});
    // Produits réels : nouveautés (déjà triées par date) + dérivé « plus vendus ».
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!on || !d || !Array.isArray(d.products)) { if (on) setProds([]); return; }
        const cards = d.products.map(toCard);
        setProds(cards);
        const sorted = [...d.products].filter((p: any) => Number(p.salesCount) > 0).sort((a: any, b: any) => Number(b.salesCount) - Number(a.salesCount)).slice(0, 8).map(toCard);
        setBest(sorted);
      })
      .catch(() => { if (on) setProds([]); });
    return () => { on = false; };
  }, []);

  // Signature discrète : les filets se tracent à l'apparition (respecte reduced-motion via CSS).
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.2 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [prods]);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (cat >= 0) params.set("cat", String(cat));
    if (q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    router.push("/catalogue" + (qs ? "?" + qs : ""));
  }

  const hasReal = (prods?.length ?? 0) > 0;
  const peek = (prods ?? []).slice(0, 4);
  const newest = (prods ?? []).slice(0, 8);
  // Catégories à mettre en avant : celles qui ont des produits d'abord, sinon les premières.
  const catOrder = [...CATS.map((c, i) => i)].sort((a, b) => (stats?.byCat[CATS[b].key] ?? 0) - (stats?.byCat[CATS[a].key] ?? 0));
  const tiles = catOrder.slice(0, 12);

  return (
    <>
      {/* ───── HÉRO — double colonne : promesse + vrais produits ───── */}
      <section className="ehero ehero2" onPointerMove={glow}>
        <div className="eh-text">
          <h1 className="kufi" ref={titleRef}>
            <span className="ln">{ar ? "سوقك الرقميّ" : "Votre marché"}</span>
            <span className="ln">{ar ? "الجزائريّ." : "numérique algérien."}</span>
          </h1>
          <p className="lead">
            {ar
              ? "اشترِ قوالب وكتبًا ودورات بتسليمٍ فوريّ، أو افتح متجرك وبِع إبداعك بعمولةٍ صفر ودفعٍ محلّيّ آمن."
              : "Achetez modèles, livres et cours en livraison instantanée, ou ouvrez votre boutique et vendez — zéro commission, paiement local sécurisé."}
          </p>
          <form className="hsearch" onSubmit={search}>
            <select value={cat} onChange={(e) => setCat(Number(e.target.value))} aria-label={ar ? "الفئة" : "Catégorie"}>
              <option value={-1}>{ar ? "كل الفئات" : "Toutes les catégories"}</option>
              {CATS.map((c, i) => <option key={c.key} value={i}>{ar ? c.ar : c.fr}</option>)}
            </select>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? "ابحث عن منتج أو متجر…" : "Chercher un produit, une boutique…"} />
            <button className="btn" type="submit">{ar ? "بحث" : "Chercher"}</button>
          </form>
          <div className="acts">
            <Link className="btn" href="/catalogue">{ar ? "تصفّح المنتجات" : "Explorer les produits"}</Link>
            <Link className="btn o" href="/register">{ar ? "افتح متجرك" : "Ouvrir ma boutique"}</Link>
          </div>
          <div className="snips">
            <span>{ar ? "تسليم فوريّ" : "Livraison instantanée"}</span>
            <span>{ar ? "عمولة 0٪" : "0% commission"}</span>
            <span>{ar ? "بائعون موثّقون" : "Vendeurs vérifiés"}</span>
            <span>{ar ? "دفع محلّيّ آمن" : "Paiement local sécurisé"}</span>
          </div>
        </div>

        {/* Aperçu produits — vrais si dispo, sinon exemples, jamais un vide */}
        <div className="eh-peek" aria-hidden={!hasReal}>
          <div className="peek-grid">
            {(hasReal ? peek : [{ id: "p1" }, { id: "p2" }, { id: "p3" }, { id: "p4" }]).map((p: any, i) => (
              <div className={"peek-c pk" + i} key={p.id || i}>
                {hasReal ? <ProductCard product={p} /> : <ProductCard id={p.id} />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Barre de confiance ───── */}
      {stats && (stats.products > 0 || stats.verifiedSellers > 0) ? (
        <section className="statband" aria-label={ar ? "أرقام المنصة" : "Chiffres"}>
          <div className="statb"><b>{stats.products.toLocaleString(ar ? "ar" : "fr")}</b><span>{ar ? "منتج رقمي" : "produits"}</span></div>
          <div className="statb"><b>{stats.verifiedSellers.toLocaleString(ar ? "ar" : "fr")}</b><span>{ar ? "بائع موثّق" : "vendeurs vérifiés"}</span></div>
          <div className="statb"><b>{CATS.length.toLocaleString(ar ? "ar" : "fr")}</b><span>{ar ? "فئة" : "catégories"}</span></div>
          <div className="statb"><b>100%</b><span>{ar ? "دفع محلي" : "paiement local"}</span></div>
        </section>
      ) : null}

      {/* ───── Catégories en tuiles visuelles ───── */}
      <section className="ecatx">
        <div className="sec-h">
          <h2>{ar ? "تصفّح حسب الفئة" : "Parcourir par catégorie"}</h2>
          <Link className="lk" href="/catalogue">{ar ? "كلّ الفئات" : "Toutes les catégories"}</Link>
        </div>
        <div className="ctiles" data-reveal>
          {tiles.map((i) => (
            <Link key={CATS[i].key} className="ctile" href={`/catalogue?cat=${i}`}>
              <span className="ctile-cv"><Cover cat={i} h={92} /></span>
              <span className="ctile-nm">{ar ? CATS[i].ar : CATS[i].fr}</span>
              {stats && stats.byCat[CATS[i].key] ? <span className="ctile-ct">{stats.byCat[CATS[i].key]}</span> : null}
            </Link>
          ))}
        </div>
      </section>

      {/* ───── Nouveautés / produits (vrais) ───── */}
      <section>
        <div className="sec-h">
          <h2>{hasReal ? (ar ? "وصل حديثًا" : "Nouveautés") : t.feat}</h2>
          <Link className="lk" href="/catalogue">{t.seeAll}</Link>
        </div>
        {prods === null ? (
          <div className="pgrid">{[0, 1, 2, 3].map((i) => <div key={i} className="card pc skel" style={{ height: 300 }} />)}</div>
        ) : hasReal ? (
          <div className="pgrid">{newest.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <>
            <FeaturedCarousel />
            <p className="note" style={{ marginTop: 10 }}>{t.sample}</p>
          </>
        )}
      </section>

      {/* ───── Les plus vendus (si disponibles) ───── */}
      {best.length >= 3 ? (
        <section>
          <div className="sec-h">
            <h2>{ar ? "الأكثر مبيعًا" : "Les plus vendus"}</h2>
            <Link className="lk" href="/catalogue">{t.seeAll}</Link>
          </div>
          <div className="pgrid">{best.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      ) : null}

      {/* ───── Comment ça marche — boucle ───── */}
      <section className="eloop">
        <div className="eloop-h" data-reveal>
          <h2 className="kufi">{ar ? "كيف تعمل ديزي؟" : "Comment ça marche ?"}</h2>
        </div>
        <div className="loop">
          <div className="lnode">
            <div className="circ"><span className="k">1</span>
              <svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg>
            </div>
            <b>{ar ? "البائع" : "Le vendeur"}</b>
            <span className="d">{ar ? "يفتح متجره ويضيف منتجاته." : "Il ouvre sa boutique et ajoute ses produits."}</span>
          </div>
          <div className="larrow"><svg viewBox="0 0 34 16"><path d="M34 8H5M12 2L5 8l7 6" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <div className="lnode">
            <div className="circ"><span className="k">2</span>
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            </div>
            <b>{ar ? "المشتري" : "L'acheteur"}</b>
            <span className="d">{ar ? "يتصفّح ويجد ما يحتاج." : "Il parcourt et trouve ce qu'il cherche."}</span>
          </div>
          <div className="larrow"><svg viewBox="0 0 34 16"><path d="M34 8H5M12 2L5 8l7 6" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <div className="lnode">
            <div className="circ"><span className="k">3</span>
              <svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>
            </div>
            <b>{ar ? "الشراء" : "L'achat"}</b>
            <span className="d">{ar ? "دفع محلّيّ وتسليم فوريّ." : "Paiement local, livraison instantanée."}</span>
          </div>
          <div className="larrow"><svg viewBox="0 0 34 16"><path d="M34 8H5M12 2L5 8l7 6" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <div className="lnode">
            <div className="circ"><span className="k">4</span>
              <svg viewBox="0 0 24 24"><path d="M3 7h18v12H3z" /><path d="M16 12h3" /><path d="M3 7l3-4h12l3 4" /></svg>
            </div>
            <b>{ar ? "أرباح فوريّة" : "Gains rapides"}</b>
            <span className="d">{ar ? "تُحوَّل خلال 48 ساعة." : "Versés sous 48 heures."}</span>
          </div>
        </div>
        <div className="loopback" aria-hidden>
          <svg viewBox="0 0 1000 46" preserveAspectRatio="none">
            <path d="M60 2 C60 40, 200 44, 500 44 C800 44, 940 40, 940 2" fill="none" stroke="var(--pri)" strokeWidth="1.4" strokeDasharray="4 5" />
            <path d="M932 12 L940 2 L948 12" fill="none" stroke="var(--pri)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="cap">{ar ? "↺ وتستمرّ الحلقة" : "↺ et la boucle continue"}</span>
        </div>
      </section>

      {/* ───── Bande « vendre » ───── */}
      <section className="esell">
        <div className="rt2" data-reveal></div>
        <div className="in">
          <div>
            <h2 className="kufi">{ar ? "بِع ما تصنعه، واحتفظ به كاملًا." : "Vendez vos créations. Gardez tout."}</h2>
            <p>{ar
              ? "افتح متجرك في دقائق، أضف منتجاتك، وابدأ البيع — دون أن نقتطع شيئًا من مبيعاتك."
              : "Ouvrez votre boutique en minutes, ajoutez vos produits et vendez — sans que nous prenions rien sur vos ventes."}</p>
            <Link className="btn" href="/register">{ar ? "افتح متجرك الآن" : "Ouvrir ma boutique"}</Link>
          </div>
          <div className="pts">
            <div className="pt"><span className="n">0٪</span><div><b>{ar ? "عمولة صفر على مبيعاتك" : "Zéro commission"}</b><span>{ar ? "كلّ دينار تبيعه يبقى لك." : "Chaque dinar vendu vous revient."}</span></div></div>
            <div className="pt"><span className="n">48h</span><div><b>{ar ? "تحويل أرباحك خلال 48 ساعة" : "Retrait sous 48 h"}</b><span>{ar ? "بسرعة وبلا تعقيد." : "Simple et rapide."}</span></div></div>
            <div className="pt"><span className="n">★</span><div><b>{ar ? "متجر موثّق بشارة ديزي" : "Boutique vérifiée"}</b><span>{ar ? "ثقة أوضح مع المشتري." : "Plus de confiance côté acheteur."}</span></div></div>
          </div>
        </div>
      </section>
    </>
  );
}
