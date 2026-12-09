"use client";

import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { Dizo } from "@/components/Dizo";
import { Splat } from "@/components/Splat";

function Ck() {
  return (
    <span className="fk" aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
}

function Spark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M18 18l-2.5-2.5M6 18l2.5-2.5M18 6l-2.5 2.5" />
    </svg>
  );
}

export default function PricingPage() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const T = ar
    ? {
        eyebrow: "الأسعار",
        slogan: "نشجّع الشباب الجزائري ليُبدع، ونكون همزة وصله من الجزائر إلى العالم.",
        sub: "اشتراك واحد وواضح. افتح متجرك، اعرض منتجاتك الرقمية، واحتفظ بكامل أرباحك — بلا عمولة على مبيعاتك.",
        planName: "متجر على ديزي",
        chip: "الأكثر اختيارًا",
        per: "/ سنة",
        fx: "≈ 30 دولار · 26 يورو · 30 USDT تقريبًا",
        feats: [
          { t: "عمولة 0% على كل مبيعاتك", hi: true },
          { t: "منتجات غير محدودة في متجرك", hi: false },
          { t: "تسليم فوري وآمن للملفّات بعد الدفع", hi: false },
          { t: "متجر موثّق بشارة ديزي", hi: false },
          { t: "سحب أرباحك بسهولة", hi: false },
          { t: "دعم متواصل بجانبك", hi: false },
        ],
        cta: "افتح متجرك الآن",
        zeroH: "لا نأخذ شيئًا من مبيعاتك.",
        zeroP: "ما تبيعه لك وحدك. الاشتراك السنوي فقط، ولا عمولة على أي عملية بيع — مهما بلغت أرباحك.",
        encH: "مكانك معنا.",
        encP: "من الجزائر إلى العالم: نمنحك الأدوات والثقة لتعرض إبداعك أمام جمهور أوسع، وتحوّل مهارتك إلى دخل.",
        faqH: "أسئلة شائعة",
        faqs: [
          ["هل الاشتراك سنوي؟", "نعم، تدفع 4000 دج مرّة واحدة في السنة لتبقى بوّابة متجرك مفتوحة طوال العام."],
          ["هل من عمولة على المبيعات؟", "لا. عمولتنا 0% — كل ما تبيعه يبقى لك بالكامل."],
          ["كيف أستلم أرباحي؟", "تُجمع مبيعاتك في حسابك، وتطلب سحبها متى شئت عبر الوسائل المتاحة في الجزائر."],
          ["ماذا يستلم المشتري؟", "فور تأكيد الدفع، تُفتح له ملفّاتك عبر رابط خاصّ وآمن — تسليم فوري."],
        ],
        closeH: "جاهز لتبدأ؟",
        closeP: "افتح متجرك اليوم، واعرض أوّل منتج رقمي لك أمام العالم.",
        closeCta: "أنشئ متجرك",
      }
    : {
        eyebrow: "Tarifs",
        slogan: "Nous encourageons les jeunes Algériens à créer, et faisons le pont de l'Algérie vers le monde.",
        sub: "Un abonnement unique et clair. Ouvrez votre boutique, vendez vos produits numériques et gardez tous vos gains — sans commission sur vos ventes.",
        planName: "Boutique sur Dizy",
        chip: "Le plus choisi",
        per: "/ an",
        fx: "≈ 30 USD · 26 EUR · 30 USDT (indicatif)",
        feats: [
          { t: "0% de commission sur toutes vos ventes", hi: true },
          { t: "Produits illimités dans votre boutique", hi: false },
          { t: "Livraison instantanée et sécurisée des fichiers", hi: false },
          { t: "Boutique vérifiée par le badge Dizy", hi: false },
          { t: "Retrait de vos gains en toute simplicité", hi: false },
          { t: "Un support continu à vos côtés", hi: false },
        ],
        cta: "Ouvrir ma boutique",
        zeroH: "Nous ne prenons rien sur vos ventes.",
        zeroP: "Ce que vous vendez est à vous. Un abonnement annuel, et zéro commission — quel que soit votre chiffre.",
        encH: "Votre place est avec nous.",
        encP: "De l'Algérie vers le monde : nous vous donnons les outils et la confiance pour montrer votre création à un public plus large.",
        faqH: "Questions fréquentes",
        faqs: [
          ["L'abonnement est-il annuel ?", "Oui, 4000 DZD une fois par an pour garder votre boutique ouverte toute l'année."],
          ["Y a-t-il une commission ?", "Non. Notre commission est de 0% — tout ce que vous vendez vous revient."],
          ["Comment je récupère mes gains ?", "Vos ventes s'accumulent sur votre compte ; vous demandez un retrait quand vous le souhaitez."],
          ["Que reçoit l'acheteur ?", "Dès le paiement confirmé, ses fichiers s'ouvrent via un lien privé et sécurisé — livraison instantanée."],
        ],
        closeH: "Prêt à commencer ?",
        closeP: "Ouvrez votre boutique aujourd'hui et présentez votre premier produit au monde.",
        closeCta: "Créer ma boutique",
      };

  return (
    <div className="price-wrap">
      <section className="price-hero">
        <Splat className="ph-star" color="var(--yellow)" spikes={12} size={78} label="دج" style={{ insetInlineStart: "2%", top: 18 }} />
        <Splat className="ph-star b" color="var(--pinky)" spikes={10} size={54} style={{ insetInlineEnd: "4%", top: 46 }} />
        <span className="price-eyebrow"><Spark />{T.eyebrow}</span>
        <h1 className="price-display">{T.slogan}</h1>
        <p className="price-sub">{T.sub}</p>
        <div className="price-dizo"><Dizo size={150} /></div>
      </section>

      <section className="plan">
        <div className="plan-top">
          <h2 className="plan-name">{T.planName}</h2>
          <span className="plan-chip">{T.chip}</span>
        </div>
        <div className="plan-price">
          <span className="plan-amt">4 000</span>
          <span className="plan-cur">{ar ? "دج" : "DZD"}</span>
          <span className="plan-per">{T.per}</span>
        </div>
        <span className="plan-fx">{T.fx}</span>
        <ul className="plan-feats">
          {T.feats.map((f) => (
            <li key={f.t} className={f.hi ? "zerohi" : ""}>
              <Ck />
              <span>{f.t}</span>
            </li>
          ))}
        </ul>
        <Link href="/register" className="btn">{T.cta}</Link>
      </section>

      <section className="zero">
        <div className="zero-num">0%</div>
        <div className="zero-tx">
          <h2>{T.zeroH}</h2>
          <p>{T.zeroP}</p>
        </div>
      </section>

      <section className="encourage">
        <Dizo size={116} />
        <div className="encourage-tx">
          <h2>{T.encH}</h2>
          <p>{T.encP}</p>
        </div>
      </section>

      <section className="pfaq">
        <h2>{T.faqH}</h2>
        {T.faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <section className="price-close">
        <h2>{T.closeH}</h2>
        <p>{T.closeP}</p>
        <Link href="/register" className="btn">{T.closeCta}</Link>
      </section>
    </div>
  );
}
