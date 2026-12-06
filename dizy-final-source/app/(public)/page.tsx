"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { Dizo, DizoDefs } from "@/components/Dizo";
import { HowToUse } from "@/components/HowToUse";
import { ProductCard } from "@/components/ProductCard";
import { PaymentBadges } from "@/components/PaymentBadges";
import { CATS, PRODUCTS } from "@/lib/data";
import { IC } from "@/lib/icons";

export default function Home() {
  const { lang, t } = useLang();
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
  const trending = lang === "ar"
    ? ["قوالب Notion", "لوحات تحكم", "خطوط عربية", "حزم أيقونات"]
    : ["Templates Notion", "Dashboards", "Polices arabes", "Packs d'icônes"];

  function search(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (cat >= 0) params.set("cat", String(cat));
    if (q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    router.push("/catalogue" + (qs ? "?" + qs : ""));
  }

  const marq = lang === "ar"
    ? "قوالب ✦ كتب رقمية ✦ أيقونات ✦ دورات ✦ تصاميم ✦ حسابات ✦ بطاقات هدايا ✦ أكواد ✦ موسيقى ✦ "
    : "Templates ✦ E-books ✦ Icônes ✦ Cours ✦ Designs ✦ Comptes ✦ Cartes cadeaux ✦ Code ✦ Musique ✦ ";

  return (
    <>
      <DizoDefs />
      <section className="hero">
        <div className="txt">
          <h1>{t.heroH}</h1>
          <p>{t.heroP}</p>
          <form className="hsearch" onSubmit={search}>
            <select value={cat} onChange={(e) => setCat(Number(e.target.value))} aria-label={lang === "ar" ? "الفئة" : "Catégorie"}>
              <option value={-1}>{lang === "ar" ? "الكل" : "Toutes"}</option>
              {CATS.map((c, i) => <option key={c.key} value={i}>{lang === "ar" ? c.ar : c.fr}</option>)}
            </select>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={lang === "ar" ? "ابحث عن منتج أو متجر…" : "Chercher un produit, une boutique…"} />
            <button className="btn" type="submit">{lang === "ar" ? "بحث" : "Chercher"}</button>
          </form>
          <div className="htags">
            {trending.map((tg, i) => <Link key={i} href={`/catalogue?q=${encodeURIComponent(tg)}`}>{tg}</Link>)}
          </div>
          <ul className="trust">
            {t.trust.map((s, i) => (
              <li key={i}><svg className="i" viewBox="0 0 24 24"><path d={IC.check} /></svg>{s}</li>
            ))}
          </ul>
          <PaymentBadges />
        </div>
        <div className="hero-dizo"><Dizo /></div>
      </section>

      <div className="marq" aria-hidden="true"><div><span>{marq}</span><span>{marq}</span></div></div>

      {stats && (stats.products > 0 || stats.verifiedSellers > 0) ? (
        <section className="statband" aria-label={lang === "ar" ? "أرقام المنصة" : "Chiffres de la plateforme"}>
          <div className="statb">
            <b>{stats.products.toLocaleString(lang === "ar" ? "ar" : "fr")}</b>
            <span>{lang === "ar" ? "منتج رقمي" : "produits"}</span>
          </div>
          <div className="statb">
            <b>{stats.verifiedSellers.toLocaleString(lang === "ar" ? "ar" : "fr")}</b>
            <span>{lang === "ar" ? "بائع موثّق" : "vendeurs vérifiés"}</span>
          </div>
          <div className="statb">
            <b>{CATS.length.toLocaleString(lang === "ar" ? "ar" : "fr")}</b>
            <span>{lang === "ar" ? "فئة" : "catégories"}</span>
          </div>
          <div className="statb">
            <b>100%</b>
            <span>{lang === "ar" ? "دفع محلي" : "paiement local"}</span>
          </div>
        </section>
      ) : null}

      <HowToUse lang={lang} />

      <section>
        <div className="sec-h"><h2>{t.cats}</h2></div>
        <div className="catg">
          {CATS.map((c, i) => (
            <Link key={c.key} className="catt" href={`/catalogue?cat=${i}`}>
              <i style={{ background: c.color }}>
                <svg className="i" viewBox="0 0 24 24"><path d={IC[c.icon]} /></svg>
              </i>
              <span className="catt-b">
                <span className="catt-n">{lang === "ar" ? c.ar : c.fr}</span>
                {stats && stats.byCat[c.key] ? (
                  <span className="catt-c">{stats.byCat[c.key]} {lang === "ar" ? "منتج" : stats.byCat[c.key] > 1 ? "produits" : "produit"}</span>
                ) : null}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="sec-h"><h2>{t.feat}</h2><Link className="lk" href="/catalogue">{t.seeAll} →</Link></div>
        <div className="grid">
          {["p1", "p5", "p4", "p6"].map((id) => <ProductCard key={id} id={id} />)}
        </div>
        <p className="note" style={{ marginTop: 10 }}>{t.sample}</p>
      </section>

      <section className="band sell">
        <h2>{lang === "ar" ? "هل لديك موهبة؟ حوّلها إلى دخل." : "Un talent ? Transformez-le en revenu."}</h2>
        <p>{lang === "ar"
          ? "افتح متجرك في دقائق، وأضف منتجاتك، وابدأ البيع لجمهور أوسع. تبقى أرباحك محفوظة في المنصّة إلى أن تسحبها — بأمان تامّ."
          : "Ouvrez votre boutique en quelques minutes, ajoutez vos produits et vendez plus large. Vos gains restent protégés jusqu'au retrait."}</p>
        <div className="feat">
          <span className="chip">{lang === "ar" ? "بدون عمولة على المبيعات" : "Sans commission"}</span>
          <span className="chip">{lang === "ar" ? "متجر موثّق" : "Boutique vérifiée"}</span>
          <span className="chip">{lang === "ar" ? "سحب سهل للأرباح" : "Retrait facile"}</span>
        </div>
        <Link className="btn d" href="/register">{lang === "ar" ? "افتح متجرك الآن" : "Ouvrir ma boutique"}</Link>
      </section>

      <section className="band buy">
        <h2>{lang === "ar" ? "هل تشتري؟ أنت في أمان." : "Vous achetez ? Vous êtes protégé."}</h2>
        <p>{lang === "ar"
          ? "كلّ متجر مُراجَع من ديزي، وكلّ ملفّ يصلك فورًا بعد الدفع. وإن حدث خلل، فالمنصّة وسيط بينك وبين البائع — أموالك لا تضيع."
          : "Chaque boutique est vérifiée, chaque fichier livré immédiatement après paiement. En cas de souci, Dizy fait l'intermédiaire — votre argent est protégé."}</p>
        <div className="feat">
          <span className="chip">{lang === "ar" ? "حماية المشتري" : "Protection acheteur"}</span>
          <span className="chip">{lang === "ar" ? "تسليم فوري" : "Livraison instantanée"}</span>
          <span className="chip">{lang === "ar" ? "اسأل البائع" : "Posez vos questions"}</span>
        </div>
      </section>

      <section className="cta">
        <div><h2>{t.ctaT}</h2><p>{t.ctaP}</p></div>
        <Link className="btn" href="/register">{t.c2}</Link>
      </section>
    </>
  );
}
