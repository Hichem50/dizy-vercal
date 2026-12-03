"use client";
import { useLang } from "@/components/LangProvider";

const SECTIONS = {
  fr: [
    ["Données collectées", "Nous collectons votre e-mail, votre nom, et, pour les vendeurs, les informations de boutique et de compte de paiement. Les reçus de paiement et pièces de vérification sont stockés de façon privée."],
    ["Utilisation", "Vos données servent à gérer votre compte, traiter les commandes, livrer les produits, verser les revenus aux vendeurs et assurer le support. Nous n'utilisons pas vos données à d'autres fins sans votre accord."],
    ["Partage", "Pour permettre la livraison, l'e-mail de l'acheteur peut être visible du vendeur concerné. Nous ne vendons pas vos données à des tiers."],
    ["Sécurité", "Les mots de passe sont chiffrés et jamais stockés en clair. L'accès à la base de données passe par nos serveurs ; les fichiers livrables et les reçus sont dans un stockage privé à accès restreint."],
    ["Vos droits", "Vous pouvez demander l'accès, la correction ou la suppression de vos données en contactant le support."],
  ],
  ar: [
    ["البيانات التي نجمعها", "نجمع بريدك واسمك، وللبائعين معلومات المتجر وحساب الدفع. تُخزَّن وصولات الدفع ووثائق التوثيق بشكل خاص."],
    ["الاستخدام", "تُستخدم بياناتك لإدارة حسابك، معالجة الطلبات، تسليم المنتجات، صرف أرباح البائعين، وتقديم الدعم. لا نستخدمها لأغراض أخرى دون موافقتك."],
    ["المشاركة", "لإتمام التسليم قد يظهر بريد المشتري للبائع المعني فقط. لا نبيع بياناتك لأي طرف ثالث."],
    ["الأمان", "كلمات السرّ مشفّرة ولا تُخزَّن كنصّ. الوصول لقاعدة البيانات يمرّ عبر خوادمنا، والملفات والوصولات في تخزين خاص محدود الوصول."],
    ["حقوقك", "يمكنك طلب الاطّلاع على بياناتك أو تصحيحها أو حذفها بالتواصل مع الدعم."],
  ],
};

export default function PrivacyPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <>
      <h1>{ar ? "سياسة الخصوصية" : "Politique de confidentialité"}</h1>
      {(ar ? SECTIONS.ar : SECTIONS.fr).map(([h, b], i) => (
        <div className="card" key={i}><h2 style={{ fontSize: 17 }}>{h}</h2><p className="k">{b}</p></div>
      ))}
    </>
  );
}
