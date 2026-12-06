// Libellés localisés des notifications, par code `type`.
type L = { fr: string; ar: string };

const LABELS: Record<string, L> = {
  PRODUCT_APPROVED: { fr: "Votre produit a été approuvé", ar: "تمت الموافقة على منتجك" },
  PRODUCT_REJECTED: { fr: "Votre produit a été refusé", ar: "تم رفض منتجك" },
  SUB_ACTIVE: { fr: "Votre abonnement vendeur est actif", ar: "تم تفعيل اشتراكك كبائع" },
  SALE: { fr: "Nouvelle vente !", ar: "عملية بيع جديدة!" },
  ORDER_READY: { fr: "Votre commande est confirmée — téléchargement prêt", ar: "تم تأكيد طلبك — التحميل جاهز" },
  PAYOUT_PAID: { fr: "Votre retrait a été payé", ar: "تم دفع سحبك" },
  STORE_APPROVED: { fr: "Votre boutique a été approuvée", ar: "تمت الموافقة على متجرك" },
  STORE_SUSPENDED: { fr: "Votre boutique a été suspendue", ar: "تم تعليق متجرك" },
  STORE_VERIFIED: { fr: "Votre boutique est vérifiée ✓", ar: "تم توثيق متجرك ✓" },
  STORE_VERIFICATION_REJECTED: { fr: "Vérification d'identité refusée", ar: "رُفض توثيق الهوية" },
  ADMIN_MESSAGE: { fr: "Message de l'administration", ar: "رسالة من الإدارة" },
  WELCOME: { fr: "Bienvenue sur Dizy 🎉", ar: "مرحبًا بك في Dizy 🎉" },
  NEW_QUESTION: { fr: "Nouvelle question sur votre produit", ar: "سؤال جديد على منتجك" },
  QUESTION_ANSWERED: { fr: "Réponse à votre question", ar: "تمت الإجابة على سؤالك" },
  ORDER_REFUNDED: { fr: "Votre commande a été remboursée", ar: "تم استرجاع مبلغ طلبك" },
};

export function notifLabel(type: string, lang: "fr" | "ar"): string {
  return LABELS[type]?.[lang] ?? type;
}
