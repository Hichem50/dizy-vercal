"use client";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

const SECTIONS = {
  fr: [
    ["Nature des produits", "Les produits vendus sur Dizy sont numériques (fichiers, accès, liens). Compte tenu de leur nature, une fois le produit livré et téléchargé, il ne peut généralement pas être « rendu »."],
    ["Principe", "En validant un achat de produit numérique livrable immédiatement, l'acheteur accepte que la livraison commence dès la confirmation et reconnaît que le droit de rétractation ne s'applique pas à un contenu déjà fourni."],
    ["Cas de remboursement", "Un remboursement peut être accordé si : le produit n'a jamais été livré, le fichier ou le lien est inaccessible ou corrompu, ou le contenu ne correspond manifestement pas à la description de la fiche produit."],
    ["Cas exclus", "Ne donnent pas lieu à remboursement : le simple changement d'avis, un produit conforme déjà téléchargé et fonctionnel, ou une incompatibilité due à l'équipement de l'acheteur alors que les prérequis étaient indiqués."],
    ["Délai de réclamation", "La demande doit être adressée au support dans un délai de 7 jours à compter de la livraison, en indiquant la commande concernée."],
    ["Comment demander", "Contactez le support depuis la page Support en précisant le numéro de commande et le motif. L'administration examine le produit et le lien avant de décider."],
    ["Traitement", "Si le remboursement est accepté, la commande est annulée, l'accès au téléchargement est révoqué, et le montant est restitué selon le moyen de paiement utilisé, dans un délai raisonnable."],
    ["Litiges vendeur", "En cas de produit non conforme, l'administration peut notifier le vendeur, retirer le produit et, si nécessaire, suspendre la boutique."],
  ],
  ar: [
    ["طبيعة المنتجات", "المنتجات المباعة على Dizy رقمية (ملفات، وصول، روابط). ونظراً لطبيعتها، بعد تسليم المنتج وتحميله لا يمكن عادةً «إرجاعه»."],
    ["المبدأ", "بتأكيد شراء منتج رقمي قابل للتسليم الفوري، يقبل المشتري أن يبدأ التسليم فور التأكيد ويقرّ بأنّ حقّ التراجع لا ينطبق على محتوى سبق تقديمه."],
    ["حالات الاسترجاع", "يُمنح الاسترجاع إذا: لم يُسلَّم المنتج أصلاً، أو كان الملف أو الرابط غير قابل للوصول أو تالفاً، أو كان المحتوى غير مطابق بوضوح لوصف بطاقة المنتج."],
    ["الحالات غير المشمولة", "لا يُسترجَع المبلغ في حال: مجرّد تغيّر الرأي، أو منتج مطابق جرى تحميله ويعمل، أو عدم توافق بسبب جهاز المشتري مع أنّ المتطلّبات كانت مذكورة."],
    ["مهلة التقديم", "يُقدَّم الطلب إلى الدعم خلال 7 أيام من تاريخ التسليم، مع ذكر الطلب المعني."],
    ["كيفية الطلب", "تواصل مع الدعم من صفحة الدعم مع ذكر رقم الطلب وسبب الاسترجاع. وتفحص الإدارة المنتج والرابط قبل القرار."],
    ["المعالجة", "إذا قُبل الاسترجاع، تُلغى الطلبية ويُلغى الوصول للتحميل، ويُعاد المبلغ حسب وسيلة الدفع المستعملة خلال مدّة معقولة."],
    ["نزاعات البائع", "عند وجود منتج غير مطابق، يمكن للإدارة إشعار البائع وإزالة المنتج، وعند الضرورة تعليق المتجر."],
  ],
};

export default function RefundPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <>
      <h1>{ar ? "سياسة الاسترجاع" : "Politique de remboursement"}</h1>
      <p className="k" style={{ opacity: 0.7, marginTop: -4 }}>{ar ? "آخر تحديث: 12 ديسمبر 2026" : "Dernière mise à jour : 12 décembre 2026"}</p>
      {(ar ? SECTIONS.ar : SECTIONS.fr).map(([h, b], i) => (
        <div className="card" key={i}><h2 style={{ fontSize: 17 }}>{h}</h2><p className="k">{b}</p></div>
      ))}
      <p className="note"><Link className="btn o" href="/support">{ar ? "اذهب إلى الدعم" : "Aller au support"}</Link></p>
    </>
  );
}
