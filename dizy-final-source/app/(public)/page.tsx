"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { CATS } from "@/lib/data";

export default function Home() {
  const { lang, t } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const [q, setQ] = useState("");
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
      <section className="ehero">
        <div className="grid">
          <div>
            <h1 className="kufi">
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
          <div className="efeat">
            <div className="ix"><span>{ar ? "مُختار المحرّر" : "Choix de la rédaction"}</span><b>001</b></div>
            <div className="th"><div className="sl"><i></i><i></i><i></i></div></div>
            <div className="bd">
              <h3 className="kufi">{ar ? "حزمة 40 شريحة — Business Plan" : "Pack 40 slides — Business Plan"}</h3>
              <div className="by">@studio.annaba · {ar ? "متجر موثّق" : "boutique vérifiée"}</div>
              <div className="row">
                <div className="pr2">2,400 <span style={{ fontSize: 12, color: "var(--mut)", fontWeight: 500 }}>{ar ? "دج" : "DZD"}</span></div>
                <div className="rt"><span className="s">★</span> 4.9 · 128</div>
              </div>
            </div>
          </div>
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
        <div className="eilist">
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
