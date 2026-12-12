"use client";
import { useLang } from "@/components/LangProvider";

const SECTIONS = {
  fr: [
    ["Responsable du traitement", "Dizy (dizy.store) est responsable du traitement des données collectées sur la plateforme. Pour toute question relative à vos données, contactez le support."],
    ["Données collectées", "Nous collectons votre e-mail et votre nom ; pour les vendeurs, les informations de boutique, les coordonnées de paiement (RIP/BaridiMob) et les pièces de vérification. Nous enregistrons aussi les données techniques nécessaires au fonctionnement et à la sécurité (journaux de connexion, adresse IP, type d'appareil)."],
    ["Finalités d'utilisation", "Vos données servent à gérer votre compte, traiter les commandes, livrer les produits, verser les revenus aux vendeurs, assurer le support et prévenir la fraude. Nous ne les utilisons pas à d'autres fins sans votre accord."],
    ["Partage", "Pour permettre la livraison, l'e-mail de l'acheteur peut être visible du vendeur concerné. Nous recourons à des prestataires techniques (hébergement, envoi d'e-mails) tenus à la confidentialité. Nous ne vendons pas vos données à des tiers."],
    ["Cookies et session", "Nous utilisons des cookies strictement nécessaires pour vous maintenir connecté et sécuriser votre session. Ils ne servent pas à la publicité."],
    ["Conservation", "Vos données sont conservées tant que votre compte est actif, puis pendant la durée nécessaire au respect de nos obligations légales et à la gestion des litiges."],
    ["Sécurité", "Les mots de passe sont chiffrés et jamais stockés en clair. L'accès à la base de données passe par nos serveurs ; les fichiers livrables et les reçus sont conservés dans un stockage privé à accès restreint."],
    ["Vos droits", "Vous pouvez demander l'accès, la correction ou la suppression de vos données, ainsi que la fermeture de votre compte, en contactant le support."],
    ["Mineurs", "La plateforme s'adresse à des personnes disposant de la capacité juridique de contracter et n'est pas destinée aux mineurs non autorisés."],
    ["Modification", "Cette politique peut évoluer. La version en vigueur est celle publiée sur cette page, avec sa date de mise à jour."],
  ],
  ar: [
    ["المسؤول عن المعالجة", "Dizy (dizy.store) هي المسؤولة عن معالجة البيانات المجمَّعة على المنصّة. ولأي استفسار حول بياناتك تواصل مع الدعم."],
    ["البيانات التي نجمعها", "نجمع بريدك واسمك؛ وللبائعين معلومات المتجر وبيانات الدفع (RIP/BaridiMob) ووثائق التوثيق. كما نسجّل البيانات التقنية اللازمة للتشغيل والأمان (سجلّات الدخول، عنوان IP، نوع الجهاز)."],
    ["أغراض الاستخدام", "تُستخدم بياناتك لإدارة حسابك ومعالجة الطلبات وتسليم المنتجات وصرف أرباح البائعين وتقديم الدعم ومنع الاحتيال. ولا نستخدمها لأغراض أخرى دون موافقتك."],
    ["المشاركة", "لإتمام التسليم قد يظهر بريد المشتري للبائع المعني فقط. ونستعين بمزوّدي خدمات تقنية (الاستضافة وإرسال البريد) ملزَمين بالسرّية. ولا نبيع بياناتك لأي طرف ثالث."],
    ["الكوكيز والجلسة", "نستخدم ملفّات كوكيز ضرورية فقط لإبقائك مسجّل الدخول وتأمين جلستك، ولا تُستعمل لأغراض إعلانية."],
    ["مدّة الحفظ", "تُحفظ بياناتك ما دام حسابك نشطاً، ثمّ للمدّة اللازمة للوفاء بالتزاماتنا القانونية ومعالجة النزاعات."],
    ["الأمان", "كلمات السرّ مشفّرة ولا تُخزَّن كنصّ. والوصول إلى قاعدة البيانات يمرّ عبر خوادمنا، والملفّات القابلة للتسليم والوصولات في تخزين خاص محدود الوصول."],
    ["حقوقك", "يمكنك طلب الاطّلاع على بياناتك أو تصحيحها أو حذفها، وكذلك إغلاق حسابك، بالتواصل مع الدعم."],
    ["القاصرون", "تتوجّه المنصّة إلى من يملكون الأهلية القانونية للتعاقد وليست موجّهة للقاصرين غير المصرّح لهم."],
    ["التعديل", "قد تتغيّر هذه السياسة، والنسخة السارية هي المنشورة في هذه الصفحة بتاريخ تحديثها."],
  ],
};

export default function PrivacyPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <>
      <h1>{ar ? "سياسة الخصوصية" : "Politique de confidentialité"}</h1>
      <p className="k" style={{ opacity: 0.7, marginTop: -4 }}>{ar ? "آخر تحديث: 12 ديسمبر 2026" : "Dernière mise à jour : 12 décembre 2026"}</p>
      {(ar ? SECTIONS.ar : SECTIONS.fr).map(([h, b], i) => (
        <div className="card" key={i}><h2 style={{ fontSize: 17 }}>{h}</h2><p className="k">{b}</p></div>
      ))}
    </>
  );
}
