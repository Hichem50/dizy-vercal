"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

const SECTIONS = {
  fr: [
    ["Notre mission", "Dizy est née d'une idée simple : permettre à chaque créateur algérien de vendre ses produits numériques, et à chaque utilisateur d'acheter en toute confiance — en dinar, avec les moyens de paiement qu'il connaît (CCP, BaridiMob, RIP). Nous supprimons les barrières entre le créateur et l'acheteur local."],
    ["Pourquoi Dizy", "Les plateformes mondiales ne conviennent pas toujours à l'Algérie : paiement compliqué, devise étrangère, confiance limitée. Dizy répond à cela par un paiement 100 % local, une validation de chaque boutique et de chaque produit, et une livraison sécurisée du fichier ou du lien après confirmation du paiement."],
    ["Pour les acheteurs", "Parcourez des produits numériques variés — modèles, e-books, icônes, polices, kits UI, cours… — payez localement, et recevez votre produit dès la confirmation. Chaque vendeur est vérifié par notre équipe, et les boutiques vérifiées affichent un badge clair."],
    ["Pour les vendeurs", "Ouvrez votre boutique en quelques minutes, publiez vos produits, choisissez le mode de livraison (fichier ou lien externe) et retirez vos revenus localement via une simple demande. Nous nous occupons de la vitrine et de la confiance ; vous vous occupez de créer."],
    ["Confiance & sécurité", "Nous modérons les boutiques et les produits, nous vérifions l'identité des vendeurs, et nous livrons les fichiers via des liens sécurisés et temporaires, uniquement après paiement. Notre objectif : un marché où les deux parties ont confiance."],
    ["Notre vision", "Faire de Dizy la première destination des produits numériques en Algérie — une plateforme où le talent algérien se monétise, en dinar, et avec dignité."],
  ],
  ar: [
    ["مهمّتنا", "وُلدت Dizy من فكرة بسيطة: أن يبيع كلّ مبدع جزائريّ منتجاته الرقمية، وأن يشتري كلّ مستخدم بثقة — بالدينار، وبوسائل الدفع التي يعرفها (CCP، BaridiMob، RIP). نُزيل الحواجز بين المبدع والمشتري المحلّي."],
    ["لماذا Dizy", "المنصّات العالمية لا تناسب الجزائر دائمًا: دفع معقّد، عملة أجنبية، وثقة ناقصة. تجيب Dizy عن ذلك بدفع محلّيّ بالكامل، ومراجعة لكلّ متجر وكلّ منتج، وتسليم آمن للملفّ أو الرابط بعد تأكيد الدفع."],
    ["للمشترين", "تصفّح منتجات رقمية متنوّعة — قوالب، كتب إلكترونية، أيقونات، خطوط، واجهات، دورات… — ادفع محلّيًا، واستلم منتجك فور التأكيد. كلّ بائع يمرّ بمراجعة فريقنا، والمتاجر الموثّقة تحمل شارة واضحة."],
    ["للبائعين", "افتح متجرك في دقائق، انشر منتجاتك، اختر طريقة التسليم (ملفّ أو رابط خارجيّ)، واسحب أرباحك محلّيًا بطلب بسيط. نحن نتكفّل بالعرض والثقة، وأنت تتكفّل بالإبداع."],
    ["الثقة والأمان", "نراجع المتاجر والمنتجات، ونوثّق هويّة البائعين، ونسلّم الملفّات عبر روابط آمنة ومؤقّتة بعد الدفع فقط. هدفنا سوقٌ يثق فيه الطرفان معًا."],
    ["رؤيتنا", "أن تصبح Dizy الوجهة الأولى للمنتجات الرقمية في الجزائر — منصّة يكسب فيها الموهوب الجزائريّ من موهبته، بالدينار، وبكرامة."],
  ],
};

export default function AboutPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const S = ar ? SECTIONS.ar : SECTIONS.fr;
  return (
    <>
      <h1>{ar ? "من نحن" : "À propos de Dizy"}</h1>
      <p style={{ maxWidth: 720, fontSize: 17, margin: "10px 0 6px", color: "var(--body)" }}>
        {ar
          ? "‏Dizy سوقٌ جزائريّ للمنتجات الرقمية يجمع المبدعين والبائعين المستقلّين بالمشترين في مكان واحد موثوق — بدفع محلّيّ وتسليم فوريّ آمن."
          : "Dizy est une place de marché algérienne de produits numériques qui réunit créateurs, vendeurs indépendants et acheteurs en un seul endroit de confiance — paiement local et livraison instantanée sécurisée."}
      </p>
      {S.map(([h, b], i) => (
        <div className="card" key={i}>
          <h2 style={{ fontSize: 17 }}>{h}</h2>
          <p className="k">{b}</p>
        </div>
      ))}
      <section className="cta" style={{ marginTop: 8 }}>
        <div>
          <h2>{ar ? "جاهز للبدء؟" : "Prêt à commencer ?"}</h2>
          <p>{ar ? "تصفّح المنتجات، أو افتح متجرك وابدأ البيع اليوم." : "Parcourez les produits, ou ouvrez votre boutique et vendez dès aujourd'hui."}</p>
        </div>
        <div className="row" style={{ gap: 10, flexWrap: "wrap", justifyContent: "flex-start" }}>
          <Link className="btn" href="/catalogue">{ar ? "تصفّح المنتجات" : "Parcourir"}</Link>
          <Link className="btn o" href="/register">{ar ? "افتح متجرك" : "Ouvrir ma boutique"}</Link>
        </div>
      </section>
    </>
  );
}
