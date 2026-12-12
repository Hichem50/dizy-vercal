"use client";
import { useLang } from "@/components/LangProvider";

const SECTIONS = {
  fr: [
    ["1. Objet", "Dizy (dizy.store) est une place de marché en ligne de produits numériques qui met en relation des vendeurs indépendants et des acheteurs en Algérie. Dizy fournit la plateforme technique ; elle n'est pas le vendeur des produits proposés. En accédant au site ou en l'utilisant, vous acceptez les présentes conditions."],
    ["2. Acceptation et capacité", "L'utilisation de Dizy suppose que vous disposez de la capacité juridique de contracter. Si vous utilisez la plateforme au nom d'une entreprise, vous déclarez être autorisé à l'engager."],
    ["3. Compte", "Vous êtes responsable de l'exactitude de vos informations et de la confidentialité de vos identifiants. Toute activité réalisée depuis votre compte vous est imputable. Prévenez-nous immédiatement en cas d'usage non autorisé."],
    ["4. Vendeurs et abonnement", "La vente requiert un abonnement vendeur actif. Le vendeur garantit détenir tous les droits nécessaires sur les produits qu'il publie et s'engage à livrer un contenu conforme à sa description. Chaque produit est soumis à validation avant publication, sans que cela ne transfère à Dizy la responsabilité de son contenu."],
    ["5. Paiements et livraison", "Le prix est affiché en dinars algériens. L'acheteur déclare son paiement via les moyens indiqués (BaridiMob, RIP, RedotPay) ; l'administration le vérifie avant la remise du produit numérique (fichier ou lien). Dizy n'héberge aucune donnée de carte bancaire."],
    ["6. Commissions et retraits", "Dizy prélève sur chaque vente une commission portée à la connaissance du vendeur. Le vendeur peut demander le retrait de son solde disponible vers son compte (RIP/BaridiMob) ; les virements sont traités manuellement par l'administration dans un délai raisonnable."],
    ["7. Propriété intellectuelle", "Le vendeur conserve les droits sur ses produits et accorde à l'acheteur une licence d'utilisation personnelle, sauf mention contraire sur la fiche produit. Toute personne estimant qu'un contenu viole ses droits peut le signaler via le support ; Dizy peut retirer le contenu concerné."],
    ["8. Contenus interdits", "Sont notamment interdits : les contenus illégaux, contrefaits, trompeurs, violents, haineux ou portant atteinte aux droits d'autrui, ainsi que les logiciels malveillants. Dizy peut retirer tout produit et suspendre tout compte concerné."],
    ["9. Avis et interactions", "Les avis doivent refléter une expérience réelle. Les faux avis, la manipulation des notes et tout propos abusif envers un autre utilisateur sont interdits."],
    ["10. Responsabilité", "Dizy agit comme intermédiaire technique ; la responsabilité des produits et de leur conformité incombe au vendeur. La plateforme est fournie « en l'état » ; dans les limites permises par la loi, Dizy ne saurait être tenue responsable des dommages indirects liés à l'usage du service."],
    ["11. Suspension et résiliation", "Dizy peut suspendre ou clôturer un compte en cas de fraude, d'abus ou de non-respect des présentes conditions. Vous pouvez cesser d'utiliser le service à tout moment."],
    ["12. Droit applicable et litiges", "Les présentes conditions sont régies par le droit algérien. En cas de litige, les parties rechercheront d'abord une solution amiable ; à défaut, les tribunaux algériens compétents seront saisis."],
    ["13. Modification", "Ces conditions peuvent évoluer. La version en vigueur est celle publiée sur cette page, avec sa date de mise à jour."],
    ["14. Contact", "Pour toute question relative à ces conditions, contactez-nous via la page Support."],
  ],
  ar: [
    ["١. الغرض", "Dizy (dizy.store) سوق إلكتروني للمنتجات الرقمية يربط بائعين مستقلّين بمشترين في الجزائر. توفّر Dizy المنصّة التقنية وليست هي البائعة للمنتجات المعروضة. بدخولك الموقع أو استخدامه فأنت توافق على هذه الشروط."],
    ["٢. القبول والأهلية", "يفترض استخدام Dizy أنّك تملك الأهلية القانونية للتعاقد. وإذا كنت تستخدم المنصّة باسم شركة فأنت تقرّ بأنّك مخوّل بإلزامها."],
    ["٣. الحساب", "أنت مسؤول عن صحّة معلوماتك وسرّية بيانات دخولك. وكل نشاط يتمّ عبر حسابك يُنسب إليك. أبلغنا فوراً عند أي استخدام غير مصرّح به."],
    ["٤. البائعون والاشتراك", "يتطلّب البيع اشتراك بائع نشطاً. يضمن البائع امتلاكه كل الحقوق اللازمة على المنتجات التي ينشرها، ويلتزم بتسليم محتوى مطابق لوصفه. ويخضع كل منتج للمراجعة قبل النشر، دون أن ينقل ذلك إلى Dizy مسؤولية محتواه."],
    ["٥. الدفع والتسليم", "تُعرض الأسعار بالدينار الجزائري. يصرّح المشتري بدفعه عبر الوسائل المتاحة (BaridiMob، RIP، RedotPay)، وتتحقّق منه الإدارة قبل تسليم المنتج الرقمي (ملف أو رابط). ولا تحتفظ Dizy بأي بيانات بطاقة بنكية."],
    ["٦. العمولات والسحب", "تقتطع Dizy عن كل عملية بيع عمولة يُعلَم بها البائع. ويمكن للبائع طلب سحب رصيده المتاح إلى حسابه (RIP/BaridiMob)، وتُنفَّذ التحويلات يدوياً من الإدارة خلال مدّة معقولة."],
    ["٧. الملكية الفكرية", "يحتفظ البائع بحقوق منتجاته ويمنح المشتري رخصة استخدام شخصي ما لم يُذكر خلاف ذلك في بطاقة المنتج. ولمن يرى أنّ محتوى ما ينتهك حقوقه أن يبلّغ عنه عبر الدعم، ويحقّ لـDizy إزالة المحتوى المعني."],
    ["٨. المحتوى الممنوع", "يُمنع بوجه خاص: المحتوى غير القانوني أو المقلَّد أو المضلِّل أو العنيف أو الكاره أو المنتهِك لحقوق الغير، وكذلك البرمجيات الخبيثة. ويحقّ لـDizy إزالة أي منتج وتعليق أي حساب مخالف."],
    ["٩. التقييمات والتفاعل", "يجب أن تعكس التقييمات تجربة حقيقية. ويُمنع التقييم الزائف والتلاعب بالنقاط وأي إساءة تجاه مستخدم آخر."],
    ["١٠. المسؤولية", "تعمل Dizy كوسيط تقني، وتقع مسؤولية المنتجات ومطابقتها على البائع. وتُقدَّم المنصّة «كما هي»، وفي حدود ما يسمح به القانون لا تتحمّل Dizy الأضرار غير المباشرة الناتجة عن استخدام الخدمة."],
    ["١١. التعليق والإنهاء", "يجوز لـDizy تعليق حساب أو إغلاقه في حال الاحتيال أو إساءة الاستخدام أو مخالفة هذه الشروط. ويمكنك التوقّف عن استخدام الخدمة في أي وقت."],
    ["١٢. القانون المطبّق والنزاعات", "تخضع هذه الشروط للقانون الجزائري. وعند أي نزاع يسعى الطرفان أولاً إلى حلّ ودّي، وإلّا رُفع الأمر إلى المحاكم الجزائرية المختصّة."],
    ["١٣. التعديل", "قد تتغيّر هذه الشروط، والنسخة السارية هي المنشورة في هذه الصفحة بتاريخ تحديثها."],
    ["١٤. التواصل", "لأي استفسار حول هذه الشروط تواصل معنا عبر صفحة الدعم."],
  ],
};

export default function TermsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <>
      <h1>{ar ? "شروط الاستخدام" : "Conditions d'utilisation"}</h1>
      <p className="k" style={{ opacity: 0.7, marginTop: -4 }}>{ar ? "آخر تحديث: 12 ديسمبر 2026" : "Dernière mise à jour : 12 décembre 2026"}</p>
      {(ar ? SECTIONS.ar : SECTIONS.fr).map(([h, b], i) => (
        <div className="card" key={i}><h2 style={{ fontSize: 17 }}>{h}</h2><p className="k">{b}</p></div>
      ))}
    </>
  );
}
