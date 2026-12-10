"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLang } from "@/components/LangProvider";

const AR = "ar";

export default function HowItWorksPage() {
  const { lang } = useLang();
  const ar = lang === AR;
  const rootRef = useRef<HTMLDivElement>(null);

  // révélation douce au défilement (mêmes [data-reveal] que l'accueil)
  useEffect(() => {
    const els = rootRef.current?.querySelectorAll("[data-reveal]");
    if (!els?.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const buyer = ar
    ? [
        ["تصفّح واكتشف", "ابحث في الشريط العلويّ أو تصفّح الأقسام حتّى تجد المنتج الذي يناسبك."],
        ["ادفع بأمان", "بريدي موب أو RIP أو RedotPay — بمرجع خاصّ لكلّ طلب يحمي حساباتك."],
        ["نزّل فورًا", "بمجرّد تأكيد الدفع يصلك المنتج مباشرةً في مكتبتك، بلا انتظار."],
      ]
    : [
        ["Parcourez", "Cherchez depuis la barre du haut ou explorez les catégories pour trouver votre produit."],
        ["Payez en sécurité", "BaridiMob, RIP ou RedotPay — avec une référence unique par commande."],
        ["Téléchargez aussitôt", "Dès le paiement confirmé, le produit arrive dans votre bibliothèque."],
      ];

  const seller = ar
    ? [
        ["افتح متجرك", "سجّل، سمِّ متجرك، وأضف شعارك — خلال دقائق."],
        ["انشر منتجك", "ارفع ملفّك، اكتب وصفًا واضحًا، وحدّد سعرك."],
        ["استقبل الطلبات", "تصلك المبيعات والتقييمات والرسائل في لوحتك."],
        ["اسحب أرباحك", "تُحوَّل إلى حسابك البنكيّ، عادةً خلال 48 ساعة."],
      ]
    : [
        ["Ouvrez votre boutique", "Inscrivez-vous, nommez votre boutique, ajoutez votre logo."],
        ["Publiez un produit", "Téléversez votre fichier, décrivez-le, fixez votre prix."],
        ["Recevez les commandes", "Ventes, avis et messages arrivent dans votre tableau de bord."],
        ["Encaissez", "Versé sur votre compte, généralement sous 48 heures."],
      ];

  const why = ar
    ? [
        ["دفع محلّيّ", "طرق تعرفها وتثق بها، لا بطاقات أجنبيّة."],
        ["تسليم فوريّ", "المنتج رقميّ — يصل لحظة الدفع."],
        ["تقييمات موثّقة", "من مشترين حقيقيّين، مع إشراف."],
        ["بائعون موثّقون", "هويّات مُراجَعة لمزيد من الأمان."],
        ["دعم بالعربيّة", "نساعدك بسرعة وبلغتك."],
      ]
    : [
        ["Paiement local", "Des moyens que vous connaissez, sans carte étrangère."],
        ["Livraison instantanée", "Le produit est numérique — livré au paiement."],
        ["Avis vérifiés", "De vrais acheteurs, avec modération."],
        ["Vendeurs vérifiés", "Des identités contrôlées, pour plus de confiance."],
        ["Support en arabe", "Une aide rapide, dans votre langue."],
      ];

  const Arrow = () => (
    <div className="larrow"><svg viewBox="0 0 34 16"><path d="M34 8H5M12 2L5 8l7 6" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
  );

  return (
    <div className="hiw" ref={rootRef}>
      {/* hero */}
      <section className="hiw-hero" data-reveal>
        <h1 className="kufi">{ar ? "كيف تعمل ديزي" : "Comment ça marche"}</h1>
        <p className="hiw-lead">
          {ar
            ? "سوقٌ رقميّ جزائريّ يصل المبدع بالمشتري: متجرك خلال دقائق، دفعٌ محلّيّ تعرفه، وتسليمٌ فوريّ بعد الدفع."
            : "Une marketplace algérienne qui relie créateurs et acheteurs : boutique en quelques minutes, paiement local, livraison instantanée."}
        </p>
      </section>

      {/* la boucle complète */}
      <section className="eloop">
        <div className="eloop-h" data-reveal>
          <h2 className="kufi">{ar ? "الدورة الكاملة" : "Le cycle complet"}</h2>
          <p>{ar ? "دورة واحدة تربط المبدع بالمشتري." : "Une boucle qui relie créateur et acheteur."}</p>
        </div>
        <div className="loop">
          <div className="lnode"><div className="circ"><span className="k">1</span><svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4" /><path d="M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4" /></svg></div><b>{ar ? "يَنشُر المبدع" : "Le créateur publie"}</b><span className="d">{ar ? "يفتح متجره ويضيف منتجاته." : "Il ouvre sa boutique et ajoute ses produits."}</span></div>
          <Arrow />
          <div className="lnode"><div className="circ"><span className="k">2</span><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg></div><b>{ar ? "يكتشف المشتري" : "L'acheteur découvre"}</b><span className="d">{ar ? "يتصفّح ويجد ما يحتاج." : "Il parcourt et trouve ce qu'il cherche."}</span></div>
          <Arrow />
          <div className="lnode"><div className="circ"><span className="k">3</span><svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg></div><b>{ar ? "بيع آمن" : "Vente sécurisée"}</b><span className="d">{ar ? "دفع محلّيّ وتسليم فوريّ." : "Paiement local, livraison instantanée."}</span></div>
          <Arrow />
          <div className="lnode"><div className="circ"><span className="k">4</span><svg viewBox="0 0 24 24"><path d="M3 7h18v12H3z" /><path d="M16 12h3" /><path d="M3 7l3-4h12l3 4" /></svg></div><b>{ar ? "أرباح فوريّة" : "Gains rapides"}</b><span className="d">{ar ? "تُحوَّل خلال 48 ساعة." : "Versés sous 48 heures."}</span></div>
        </div>
        <div className="loopback" aria-hidden>
          <svg viewBox="0 0 1000 46" preserveAspectRatio="none">
            <path d="M60 2 C60 40, 200 44, 500 44 C800 44, 940 40, 940 2" fill="none" stroke="var(--pri)" strokeWidth="1.4" strokeDasharray="4 5" />
            <path d="M932 12 L940 2 L948 12" fill="none" stroke="var(--pri)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="cap">{ar ? "↺ وتستمرّ الحلقة" : "↺ et la boucle continue"}</span>
        </div>
      </section>

      {/* deux parcours */}
      <section className="hiw-tracks">
        <div className="hiw-track" data-reveal>
          <div className="hiw-track-h"><span className="hiw-badge">{ar ? "للمشتري" : "Pour l'acheteur"}</span><h2 className="kufi">{ar ? "تشتري في ثلاث خطوات" : "Acheter en 3 étapes"}</h2></div>
          <ol className="hiw-steps">
            {buyer.map(([t, d], i) => (
              <li key={i} className="hiw-step"><span className="n">{i + 1}</span><div><b>{t}</b><span>{d}</span></div></li>
            ))}
          </ol>
        </div>
        <div className="hiw-track" data-reveal>
          <div className="hiw-track-h"><span className="hiw-badge alt">{ar ? "للبائع" : "Pour le vendeur"}</span><h2 className="kufi">{ar ? "تبيع في أربع خطوات" : "Vendre en 4 étapes"}</h2></div>
          <ol className="hiw-steps">
            {seller.map(([t, d], i) => (
              <li key={i} className="hiw-step"><span className="n">{i + 1}</span><div><b>{t}</b><span>{d}</span></div></li>
            ))}
          </ol>
        </div>
      </section>

      {/* pourquoi ديزي */}
      <section className="hiw-why">
        <div className="eloop-h" data-reveal><h2 className="kufi">{ar ? "لماذا ديزي" : "Pourquoi Dizy"}</h2><p>{ar ? "ثقة، وضوح، وراحة." : "Confiance, clarté, simplicité."}</p></div>
        <div className="hiw-why-grid" data-reveal>
          {why.map(([t, d], i) => (
            <div key={i} className="hiw-why-item"><b>{t}</b><span>{d}</span></div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="hiw-cta" data-reveal>
        <h2 className="kufi">{ar ? "جاهز تبدأ؟" : "Prêt à commencer ?"}</h2>
        <p>{ar ? "افتح متجرك اليوم، أو تصفّح ما يبيعه المبدعون الجزائريّون." : "Ouvrez votre boutique, ou explorez ce que créent les Algériens."}</p>
        <div className="hiw-cta-ac">
          <Link className="btn" href="/register">{ar ? "افتح متجرك" : "Ouvrir ma boutique"}</Link>
          <Link className="btn ghost" href="/catalogue">{ar ? "تصفّح المتجر" : "Explorer le catalogue"}</Link>
        </div>
      </section>
    </div>
  );
}
