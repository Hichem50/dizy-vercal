"use client";
import { useLang } from "@/components/LangProvider";

const SECTIONS = {
  fr: [
    ["1. Objet", "Dizy est une place de marché de produits numériques mettant en relation des vendeurs indépendants et des acheteurs en Algérie. En utilisant la plateforme, vous acceptez les présentes conditions."],
    ["2. Comptes", "Vous êtes responsable de l'exactitude de vos informations et de la confidentialité de votre mot de passe. Un compte peut être suspendu en cas de fraude, d'abus ou de non-respect de ces conditions."],
    ["3. Vendeurs et abonnement", "La vente requiert un abonnement vendeur actif. Le vendeur garantit détenir les droits sur les produits qu'il publie et s'engage à livrer un contenu conforme à la description. Les produits sont soumis à validation avant publication."],
    ["4. Paiements et livraison", "Le paiement est déclaré par l'acheteur puis vérifié par l'administration avant la remise du produit numérique (fichier ou lien). Dizy peut prélever une commission indiquée au vendeur."],
    ["5. Retraits", "Le vendeur peut demander le retrait de son solde disponible vers son compte (CCP/RIP/BaridiMob). Les virements sont traités manuellement par l'administration."],
    ["6. Contenus interdits", "Sont interdits : contenus illégaux, contrefaits, trompeurs, ou portant atteinte aux droits d'autrui. Dizy peut retirer tout produit et suspendre tout compte concerné."],
    ["7. Responsabilité", "Dizy agit comme intermédiaire. La responsabilité du contenu incombe au vendeur. Dizy met en œuvre des moyens raisonnables de modération mais ne garantit pas l'absence totale de litige."],
    ["8. Modification", "Ces conditions peuvent évoluer. La version en vigueur est celle publiée sur cette page."],
  ],
  ar: [
    ["١. الغرض", "Dizy سوق للمنتجات الرقمية يربط بائعين مستقلّين بمشترين في الجزائر. باستخدامك المنصّة فأنت توافق على هذه الشروط."],
    ["٢. الحسابات", "أنت مسؤول عن صحّة معلوماتك وسرّية كلمة سرّك. يجوز تعليق الحساب في حال الاحتيال أو إساءة الاستخدام أو مخالفة هذه الشروط."],
    ["٣. البائعون والاشتراك", "يتطلّب البيع اشتراك بائع نشطاً. يضمن البائع امتلاكه حقوق المنتجات التي ينشرها، ويلتزم بتسليم محتوى مطابق للوصف. تخضع المنتجات للمراجعة قبل النشر."],
    ["٤. الدفع والتسليم", "يُصرّح المشتري بالدفع ثم تتحقّق منه الإدارة قبل تسليم المنتج الرقمي (ملف أو رابط). قد تقتطع Dizy عمولة مُبيَّنة للبائع."],
    ["٥. السحب", "يمكن للبائع طلب سحب رصيده المتاح إلى حسابه (CCP/RIP/BaridiMob). تُنفَّذ التحويلات يدوياً من الإدارة."],
    ["٦. المحتوى الممنوع", "يُمنع المحتوى غير القانوني أو المقلَّد أو المضلِّل أو المنتهِك لحقوق الغير. يحقّ لـDizy إزالة أي منتج وتعليق أي حساب مخالف."],
    ["٧. المسؤولية", "تعمل Dizy كوسيط، ومسؤولية المحتوى تقع على البائع. تبذل Dizy جهداً معقولاً في الإشراف لكنها لا تضمن انعدام النزاعات كلّياً."],
    ["٨. التعديل", "قد تتغيّر هذه الشروط، والنسخة السارية هي المنشورة في هذه الصفحة."],
  ],
};

export default function TermsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <>
      <h1>{ar ? "شروط الاستخدام" : "Conditions d'utilisation"}</h1>
      {(ar ? SECTIONS.ar : SECTIONS.fr).map(([h, b], i) => (
        <div className="card" key={i}><h2 style={{ fontSize: 17 }}>{h}</h2><p className="k">{b}</p></div>
      ))}
    </>
  );
}
