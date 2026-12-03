"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

const SECTIONS = {
  fr: [
    ["Nature des produits", "Les produits vendus sur Dizy sont numériques (fichiers, accès, liens). Une fois le produit livré et téléchargé, il ne peut généralement pas être « rendu »."],
    ["Cas de remboursement", "Un remboursement peut être accordé si : le produit n'a jamais été livré, le fichier/lien est inaccessible ou corrompu, ou le contenu ne correspond manifestement pas à la description."],
    ["Comment demander", "Contactez le support depuis la page Support en indiquant la commande concernée. L'administration examine le produit et le lien, puis décide du remboursement."],
    ["Traitement", "Si le remboursement est accepté, la commande est annulée, l'accès au téléchargement est révoqué, et le montant est restitué selon le moyen de paiement utilisé."],
    ["Litiges vendeur", "En cas de produit non conforme, l'administration peut notifier le vendeur, retirer le produit et, si nécessaire, suspendre la boutique."],
  ],
  ar: [
    ["طبيعة المنتجات", "المنتجات المباعة على Dizy رقمية (ملفات، وصول، روابط). بعد تسليم المنتج وتحميله لا يمكن عادةً «إرجاعه»."],
    ["حالات الاسترجاع", "يُمنح الاسترجاع إذا: لم يُسلَّم المنتج أصلاً، أو كان الملف/الرابط غير قابل للوصول أو تالفاً، أو كان المحتوى غير مطابق للوصف بوضوح."],
    ["كيفية الطلب", "تواصل مع الدعم من صفحة الدعم مع ذكر الطلب المعني. تفحص الإدارة المنتج والرابط ثم تقرّر الاسترجاع."],
    ["المعالجة", "إذا قُبل الاسترجاع، تُلغى الطلبية ويُلغى الوصول للتحميل ويُعاد المبلغ حسب وسيلة الدفع المستعملة."],
    ["نزاعات البائع", "عند وجود منتج غير مطابق، يمكن للإدارة إشعار البائع وإزالة المنتج، وعند الضرورة تعليق المتجر."],
  ],
};

export default function RefundPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <>
      <h1>{ar ? "سياسة الاسترجاع" : "Politique de remboursement"}</h1>
      {(ar ? SECTIONS.ar : SECTIONS.fr).map(([h, b], i) => (
        <div className="card" key={i}><h2 style={{ fontSize: 17 }}>{h}</h2><p className="k">{b}</p></div>
      ))}
      <p className="note"><Link className="btn o" href="/support">{ar ? "اذهب إلى الدعم" : "Aller au support"}</Link></p>
    </>
  );
}
