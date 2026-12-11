"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { CATS } from "@/lib/data";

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

  useEffect(() => {
    let on = true;
    fetch("/api/stats/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (on && d && typeof d.products === "number") setStats(d); })
      .catch(() => {});
    return () => { on = false; };
  }, []);

  // Signature discrète : les filets se tracent à l'apparition (respecte reduced-motion via CSS).
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.35 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (cat >= 0) params.set("cat", String(cat));
    if (q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    router.push("/catalogue" + (qs ? "?" + qs : ""));
  }

  return (
    <>
      {/* Hero éditorial — type en vedette, pas de boîtes, pas de mascotte */}
      <section className="ehero" onPointerMove={glow}>
        <div className="grid">
          <div>
            <h1 className="kufi" ref={titleRef}>
              <span className="ln">{ar ? "حوّل مهاراتك" : "Transformez"}</span>
              <span className="ln">{ar ? "إلى دخلٍ حقيقيّ." : "vos talents en revenus."}</span>
            </h1>
            <div className="lead-row">
              <p className="lead">
                {ar
                  ? "سوقٌ جزائريّ للمنتجات الرقمية — اعرض قوالبك وكتبك ودوراتك، وبِعها لجمهورٍ يبحث عنها، بتسليمٍ فوريّ وعمولةٍ صفر."
                  : "La marketplace algérienne des produits numériques — vendez vos modèles, livres et cours à un public qui les cherche, livraison instantanée et zéro commission."}
              </p>
              <div className="acts">
                <Link className="btn" href="/catalogue">{ar ? "تصفّح المنتجات" : "Explorer"}</Link>
                <Link className="btn o" href="/register">{ar ? "افتح متجرك" : "Ouvrir ma boutique"}</Link>
              </div>
            </div>
            <form className="hsearch" onSubmit={search} style={{ marginTop: 18 }}>
              <select value={cat} onChange={(e) => setCat(Number(e.target.value))} aria-label={ar ? "الفئة" : "Catégorie"}>
                <option value={-1}>{ar ? "كل الفئات" : "Toutes les catégories"}</option>
                {CATS.map((c, i) => <option key={c.key} value={i}>{ar ? c.ar : c.fr}</option>)}
              </select>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? "ابحث عن منتج أو متجر…" : "Chercher un produit, une boutique…"} />
              <button className="btn" type="submit">{ar ? "بحث" : "Chercher"}</button>
            </form>
            <div className="snips">
              <span>{ar ? "تسليم فوريّ" : "Livraison instantanée"}</span>
              <span>{ar ? "عمولة 0٪" : "0% commission"}</span>
              <span>{ar ? "بائعون موثّقون" : "Vendeurs vérifiés"}</span>
              <span>{ar ? "دفع محلّيّ آمن" : "Paiement local sécurisé"}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Comment ça marche — boucle à flèches (chaîne du marché) */}
      <section className="eloop">
        <div className="eloop-h" data-reveal>
          <h2 className="kufi">{ar ? "كيف تعمل ديزي؟" : "Comment ça marche ?"}</h2>
          <p>{ar ? "دورة واحدة تربط المبدع بالمشتري." : "Une boucle qui relie créateur et acheteur."}</p>
        </div>
        <div className="loop">
          <div className="lnode">
            <div className="circ"><span className="k">1</span>
              <svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4" /><path d="M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4" /></svg>
            </div>
            <b>{ar ? "يَنشُر المبدع" : "Le créateur publie"}</b>
            <span className="d">{ar ? "يفتح متجره ويضيف منتجاته." : "Il ouvre sa boutique et ajoute ses produits."}</span>
          </div>
          <div className="larrow"><svg viewBox="0 0 34 16"><path d="M34 8H5M12 2L5 8l7 6" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <div className="lnode">
            <div className="circ"><span className="k">2</span>
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
            </div>
            <b>{ar ? "يكتشف المشتري" : "L'acheteur découvre"}</b>
            <span className="d">{ar ? "يتصفّح ويجد ما يحتاج." : "Il parcourt et trouve ce qu'il cherche."}</span>
          </div>
          <div className="larrow"><svg viewBox="0 0 34 16"><path d="M34 8H5M12 2L5 8l7 6" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <div className="lnode">
            <div className="circ"><span className="k">3</span>
              <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg>
            </div>
            <b>{ar ? "بيع آمن" : "Vente sécurisée"}</b>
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

      {stats && (stats.products > 0 || stats.verifiedSellers > 0) ? (
        <section className="statband" aria-label={ar ? "أرقام المنصة" : "Chiffres"}>
          <div className="statb"><b>{stats.products.toLocaleString(ar ? "ar" : "fr")}</b><span>{ar ? "منتج رقمي" : "produits"}</span></div>
          <div className="statb"><b>{stats.verifiedSellers.toLocaleString(ar ? "ar" : "fr")}</b><span>{ar ? "بائع موثّق" : "vendeurs vérifiés"}</span></div>
          <div className="statb"><b>{CATS.length.toLocaleString(ar ? "ar" : "fr")}</b><span>{ar ? "فئة" : "catégories"}</span></div>
          <div className="statb"><b>100%</b><span>{ar ? "دفع محلي" : "paiement local"}</span></div>
        </section>
      ) : null}

      {/* Index des catégories — liste numérotée, pas de boîtes */}
      <section className="eindex">
        <h2>{t.cats}</h2>
        <div className="eilist" data-reveal>
          {CATS.map((c, i) => (
            <Link key={c.key} className="eicell" href={`/catalogue?cat=${i}`}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              <span className="nm">{ar ? c.ar : c.fr}</span>
              {stats && stats.byCat[c.key] ? <span className="ct">{stats.byCat[c.key]}</span> : null}
            </Link>
          ))}
        </div>
      </section>

      {/* Produits mis en avant — seules cartes conservées */}
      <section>
        <div className="sec-h" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
          <h2>{t.feat}</h2>
          <Link className="lk" href="/catalogue">{t.seeAll}</Link>
        </div>
        <FeaturedCarousel />
        <p className="note" style={{ marginTop: 10 }}>{t.sample}</p>
      </section>

      {/* Bande « vendre » — ouverte, sans boîte */}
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
