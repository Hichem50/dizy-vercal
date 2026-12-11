"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { Logo } from "@/components/Logo";
import { IC } from "@/lib/icons";
import { SkeletonList } from "@/components/Skeleton";

const A = {
  fr: {
    title: "Administration", sub: "Validation des boutiques, produits et paiements.",
    tabs: ["Boutiques", "Produits", "Paiements", "Retraits", "Commandes", "Utilisateurs", "Réglages", "Support", "Questions", "Avis", "Messages"],
    pendingPayouts: "Demandes de retrait", cAccount: "Compte", payNow: "Marquer payé", refPrompt: "Référence du virement (facultatif) :",
    pouDone: "Retrait marqué comme payé.", pouPaid: "Payé", pouReq: "En attente", noPayouts: "Aucune demande de retrait.",
    cOwner: "Propriétaire", cStatus: "Statut", approveStore: "Approuver", suspendStore: "Suspendre", noStores: "Aucune boutique.",
    storeApproved: "Boutique approuvée.", storeSuspended: "Boutique suspendue.",
    kyc: "Identité", verifyBtn: "Vérifier", rejectVerif: "Refuser", viewDoc: "Voir pièce", msgOwner: "Message",
    storeVerified: "Boutique vérifiée.", storeVerifRejected: "Vérification refusée.",
    msgPrompt: "Message à envoyer au vendeur :", msgSent: "Message envoyé.",
    banBtn: "Bannir", unbanBtn: "Réactiver", toSeller: "→ Vendeur", toBuyer: "→ Acheteur", banned: "Banni",
    refundBtn: "Rembourser", refundConfirm: "Rembourser cette commande ? Le téléchargement sera révoqué.", refundDone: "Commande remboursée.",
    paidOrders: "Commandes payées (remboursement possible)",
    supportTitle: "Support", supportEmpty: "Aucun message.", reply: "Répondre", replyPrompt: "Votre réponse :",
    statRevenue: "Revenu plateforme", statUsers: "Utilisateurs", statSellers: "Vendeurs", statOrders: "Ventes", statProducts: "Produits publiés", statCommission: "Commission",
    pendingStores: "Boutiques en attente", pendingProducts: "Produits en attente", pendingPay: "Paiements à confirmer",
    none: "Rien en attente pour le moment.", settings: "Comptes de réception et prix",
    priceLbl: "Prix de l'abonnement annuel (DZD)", save: "Enregistrer", saved: "Réglages enregistrés.",
    accounts: "Comptes de réception (RIP / BaridiMob / RedotPay)", site: "Voir le site",
    accHint: "Ces comptes s'affichent à l'acheteur sur la page produit. Vérifiez chaque chiffre.",
    accNumber: "Numéro du compte", accHolder: "Nom du titulaire", accNote: "Note / instructions pour l'acheteur (optionnel)",
    cProd: "Produit", cStore: "Boutique", cPrice: "Prix",
    approve: "Approuver", reject: "Refuser", approved: "Produit publié.", rejected: "Produit refusé.",
    cMethod: "Méthode", cRef: "Référence", cAmount: "Montant",
    confirmPay: "Confirmer", payConfirmed: "Paiement confirmé — abonnement activé.", payRejected: "Paiement refusé.",
    pendingOrders: "Commandes à confirmer", cBuyer: "Acheteur", cReceipt: "Reçu",
    orderConfirmed: "Commande confirmée — téléchargement débloqué.", orderRejected: "Commande annulée.",
    usersTitle: "Utilisateurs inscrits", usersEmpty: "Aucun utilisateur pour le moment.",
    cName: "Nom", cEmail: "E-mail", cRole: "Rôle", cJoined: "Inscrit le",
    roleBuyer: "Acheteur", roleSeller: "Vendeur", roleAdmin: "Admin",
    loading: "Chargement…", logout: "Déconnexion",
    loginTitle: "Espace administrateur", loginSub: "Entrez le mot de passe administrateur.",
    pass: "Mot de passe", enter: "Entrer", badPass: "Mot de passe incorrect.",
    tooMany: "Trop de tentatives. Réessayez dans quelques minutes.",
    notConfigured: "Mot de passe admin non configuré. Ajoutez la variable ADMIN_PASSWORD dans Vercel (Settings → Environment Variables), puis redéployez.",
    username: "Nom d'utilisateur",
    twofaTitle: "Vérification en deux étapes", twofaSub: "Entrez le code de votre application d'authentification (ou un code de secours).",
    code: "Code", verify: "Vérifier", badCode: "Code incorrect ou expiré.",
    captchaWait: "Validation anti-robot requise.",
  },
  ar: {
    title: "لوحة الإدارة", sub: "مراجعة المتاجر والمنتجات والمدفوعات.",
    tabs: ["المتاجر", "المنتجات", "المدفوعات", "السحوبات", "الطلبات", "المستخدمون", "الإعدادات", "الدعم", "الأسئلة", "التقييمات", "الرسائل"],
    pendingPayouts: "طلبات السحب", cAccount: "الحساب", payNow: "تحديد كمدفوع", refPrompt: "مرجع التحويل (اختياري):",
    pouDone: "تم تحديد السحب كمدفوع.", pouPaid: "مدفوع", pouReq: "قيد الانتظار", noPayouts: "لا توجد طلبات سحب.",
    cOwner: "المالك", cStatus: "الحالة", approveStore: "موافقة", suspendStore: "تعليق", noStores: "لا توجد متاجر.",
    storeApproved: "تمت الموافقة على المتجر.", storeSuspended: "تم تعليق المتجر.",
    kyc: "الهوية", verifyBtn: "توثيق", rejectVerif: "رفض", viewDoc: "عرض الوثيقة", msgOwner: "رسالة",
    storeVerified: "تم توثيق المتجر.", storeVerifRejected: "رُفض التوثيق.",
    msgPrompt: "الرسالة التي تُرسَل للبائع:", msgSent: "أُرسلت الرسالة.",
    banBtn: "حظر", unbanBtn: "إلغاء الحظر", toSeller: "← بائع", toBuyer: "← مشترٍ", banned: "محظور",
    refundBtn: "استرجاع", refundConfirm: "استرجاع هذه الطلبية؟ سيُلغى التحميل.", refundDone: "تم استرجاع الطلبية.",
    paidOrders: "طلبات مدفوعة (يمكن استرجاعها)",
    supportTitle: "الدعم", supportEmpty: "لا رسائل.", reply: "ردّ", replyPrompt: "ردّك:",
    statRevenue: "إيراد المنصّة", statUsers: "المستخدمون", statSellers: "البائعون", statOrders: "المبيعات", statProducts: "منتجات منشورة", statCommission: "العمولة",
    pendingStores: "متاجر قيد المراجعة", pendingProducts: "منتجات قيد المراجعة", pendingPay: "مدفوعات للتأكيد",
    none: "لا شيء قيد الانتظار حاليًا.", settings: "حسابات الاستلام والسعر",
    priceLbl: "سعر الاشتراك السنوي (د.ج)", save: "حفظ", saved: "تم حفظ الإعدادات.",
    accounts: "حسابات الاستلام (RIP / BaridiMob / RedotPay)", site: "عرض الموقع",
    accHint: "تظهر هذه الحسابات للمشتري في صفحة المنتج. تحقّق من كل رقم جيدًا.",
    accNumber: "رقم الحساب", accHolder: "اسم صاحب الحساب", accNote: "ملاحظة / تعليمات للمشتري (اختياري)",
    cProd: "المنتج", cStore: "المتجر", cPrice: "السعر",
    approve: "موافقة ونشر", reject: "رفض", approved: "تم نشر المنتج.", rejected: "تم رفض المنتج.",
    cMethod: "الطريقة", cRef: "المرجع", cAmount: "المبلغ",
    confirmPay: "تأكيد الدفع", payConfirmed: "تم تأكيد الدفع — فُعّل الاشتراك.", payRejected: "تم رفض الدفع.",
    pendingOrders: "طلبات للتأكيد", cBuyer: "المشتري", cReceipt: "الوصل",
    orderConfirmed: "تم تأكيد الطلب — فُتح التحميل للمشتري.", orderRejected: "تم إلغاء الطلب.",
    usersTitle: "المستخدمون المسجّلون", usersEmpty: "لا مستخدمين حاليًا.",
    cName: "الاسم", cEmail: "البريد", cRole: "الدور", cJoined: "تاريخ التسجيل",
    roleBuyer: "مشترٍ", roleSeller: "بائع", roleAdmin: "مشرف",
    loading: "جارٍ التحميل…", logout: "خروج",
    loginTitle: "فضاء الإدارة", loginSub: "أدخل كلمة سرّ المشرف.",
    pass: "كلمة السرّ", enter: "دخول", badPass: "كلمة السرّ غير صحيحة.",
    tooMany: "محاولات كثيرة. أعد المحاولة بعد دقائق.",
    notConfigured: "كلمة سرّ الأدمن غير مضبوطة. أضف المتغيّر ADMIN_PASSWORD في Vercel (Settings → Environment Variables) ثم أعد النشر.",
    username: "اسم المستخدم",
    twofaTitle: "تحقّق بخطوتين", twofaSub: "أدخل الرمز من تطبيق المصادقة (أو رمزًا احتياطيًّا).",
    code: "الرمز", verify: "تحقّق", badCode: "رمز غير صحيح أو منتهٍ.",
    captchaWait: "يلزم التحقّق من أنّك لست روبوتًا.",
  },
};

// Activés par variables d'environnement publiques (sinon masqués, rien ne casse).
const CAPTCHA_SITEKEY = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY || "";
const HAS_USERNAME = process.env.NEXT_PUBLIC_ADMIN_HAS_USERNAME === "1";

type P = { id: string; title: string; price: number; storeName: string | null; storeId?: string | null; catKey?: string | null; description?: string | null; previewUrls?: string[]; videoUrl?: string | null; fileUrl?: string | null; fileIsExternal?: boolean; hasFile?: boolean };
type Pay = { id: string; method: string; reference: string; amount: number; storeName: string | null; receiptUrl?: string | null };
type Ord = { id: string; title: string | null; buyerEmail: string | null; method: string; reference: string; amount: number; receiptUrl: string | null };
type Usr = { id: string; email: string; fullName: string | null; role: string; status: string; createdAt: string };
type AQ = { id: string; question: string; answer: string | null; status: string; productTitle: string; askerName: string; createdAt: string };
type Pou = { id: string; amount: number; method: string; accountInfo: string; status: string; reference: string | null; storeName: string | null };
type Str = { id: string; name: string; slug: string; status: string; ownerEmail: string; verified: boolean; verificationStatus: string; docUrl: string | null };
type PaidOrd = { id: string; title: string | null; buyerEmail: string | null; method: string; reference: string; amount: number };
type SupportThread = { userId: string; email: string; messages: { body: string; fromAdmin: boolean; createdAt: string }[] };
type Stats = Record<string, number>;

export default function Admin() {
  const { lang, setLang, money } = useLang();
  const t = A[lang];
  const [authed, setAuthed] = useState<null | boolean>(null);
  const [configured, setConfigured] = useState(true);
  const [pwd, setPwd] = useState("");
  const [uname, setUname] = useState("");
  const [stage, setStage] = useState<"pw" | "2fa">("pw");
  const [code, setCode] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState(0);
  const [toast, setToast] = useState("");
  const [pend, setPend] = useState<P[]>([]);
  const [listStatus, setListStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [pays, setPays] = useState<Pay[]>([]);
  const [payStatus, setPayStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [ords, setOrds] = useState<Ord[]>([]);
  const [paidOrds, setPaidOrds] = useState<PaidOrd[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [threads, setThreads] = useState<SupportThread[]>([]);
  const [supStatus, setSupStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [ordStatus, setOrdStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [usrs, setUsrs] = useState<Usr[]>([]);
  const [usrStatus, setUsrStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [aqs, setAqs] = useState<AQ[]>([]);
  const [aqStatus, setAqStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [pous, setPous] = useState<Pou[]>([]);
  const [pouStatus, setPouStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [strs, setStrs] = useState<Str[]>([]);
  const [arev, setArev] = useState<{ id: string; rating: number; comment: string | null; hidden: boolean; storeName: string | null; storeSlug: string | null; buyerName: string | null; createdAt: string }[]>([]);
  const [acontact, setAcontact] = useState<{ id: string; name: string; email: string; message: string; read: boolean; createdAt: string }[]>([]);
  const [strStatus, setStrStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [setg, setSetg] = useState<{ accounts: Record<string, { number: string; holder: string }>; note: string; subscriptionPrice: number } | null>(null);
  const [savingSetg, setSavingSetg] = useState(false);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2400); };
  const I = (k: string) => <svg className="i" viewBox="0 0 24 24"><path d={IC[k]} /></svg>;

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d) => { setAuthed(Boolean(d.admin)); setConfigured(Boolean(d.configured)); })
      .catch(() => setAuthed(false));
  }, []);

  // Charge le script Turnstile une seule fois si le captcha est activé.
  useEffect(() => {
    if (!CAPTCHA_SITEKEY || authed === true) return;
    if (document.getElementById("cf-turnstile-script")) return;
    const s = document.createElement("script");
    s.id = "cf-turnstile-script";
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    s.async = true; s.defer = true;
    document.head.appendChild(s);
  }, [authed]);

  const load = useCallback(() => {
    setListStatus("loading");
    fetch("/api/admin/products")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => {
        setPend((d.products ?? []).map((p: any) => ({ id: p.id, title: p.title, price: p.price, storeName: p.storeName })));
        setListStatus("ok");
      })
      .catch(() => setListStatus("ok"));
  }, []);

  const loadPayments = useCallback(() => {
    setPayStatus("loading");
    fetch("/api/admin/payments")
      .then((r) => (r.ok ? r.json() : { payments: [] }))
      .then((d) => {
        setPays((d.payments ?? []).map((p: any) => ({ id: p.id, method: p.method, reference: p.reference, amount: p.amount, storeName: p.storeName })));
        setPayStatus("ok");
      })
      .catch(() => setPayStatus("ok"));
  }, []);

  const loadOrders = useCallback(() => {
    setOrdStatus("loading");
    fetch("/api/admin/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => {
        setOrds((d.orders ?? []).map((o: any) => ({ id: o.id, title: o.title, buyerEmail: o.buyerEmail, method: o.method, reference: o.reference, amount: o.amount, receiptUrl: o.receiptUrl ?? null })));
        setPaidOrds((d.paid ?? []).map((o: any) => ({ id: o.id, title: o.title, buyerEmail: o.buyerEmail, method: o.method, reference: o.reference, amount: o.amount })));
        setOrdStatus("ok");
      })
      .catch(() => setOrdStatus("ok"));
  }, []);

  const loadAdminQuestions = useCallback(() => {
    setAqStatus("loading");
    fetch("/api/admin/questions")
      .then((r) => (r.ok ? r.json() : { questions: [] }))
      .then((d) => { setAqs(d.questions ?? []); setAqStatus("ok"); })
      .catch(() => setAqStatus("ok"));
  }, []);

  const loadUsers = useCallback(() => {
    setUsrStatus("loading");
    fetch("/api/admin/users")
      .then((r) => (r.ok ? r.json() : { users: [] }))
      .then((d) => {
        setUsrs((d.users ?? []).map((u: any) => ({ id: u.id, email: u.email, fullName: u.fullName, role: u.role, createdAt: u.createdAt })));
        setUsrStatus("ok");
      })
      .catch(() => setUsrStatus("ok"));
  }, []);

  const loadPayouts = useCallback(() => {
    setPouStatus("loading");
    fetch("/api/admin/payouts")
      .then((r) => (r.ok ? r.json() : { payouts: [] }))
      .then((d) => {
        setPous((d.payouts ?? []).map((p: any) => ({ id: p.id, amount: p.amount, method: p.method, accountInfo: p.accountInfo, status: p.status, reference: p.reference ?? null, storeName: p.storeName })));
        setPouStatus("ok");
      })
      .catch(() => setPouStatus("ok"));
  }, []);

  const loadStores = useCallback(() => {
    setStrStatus("loading");
    fetch("/api/admin/stores")
      .then((r) => (r.ok ? r.json() : { stores: [] }))
      .then((d) => { setStrs(d.stores ?? []); setStrStatus("ok"); })
      .catch(() => setStrStatus("ok"));
  }, []);

  const loadStats = useCallback(() => {
    fetch("/api/admin/stats").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && typeof d.users === "number") setStats(d); }).catch(() => {});
  }, []);
  const loadSupport = useCallback(() => {
    setSupStatus("loading");
    fetch("/api/admin/support").then((r) => (r.ok ? r.json() : { threads: [] })).then((d) => { setThreads(d.threads ?? []); setSupStatus("ok"); }).catch(() => setSupStatus("ok"));
  }, []);
  const loadAdminReviews = useCallback(() => {
    fetch("/api/admin/reviews").then((r) => (r.ok ? r.json() : { reviews: [] })).then((d) => setArev(d.reviews ?? [])).catch(() => {});
  }, []);
  async function toggleReviewHidden(id: string, hidden: boolean) {
    const res = await fetch("/api/admin/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, hidden }) });
    if (res.ok) loadAdminReviews();
  }
  const loadAdminContact = useCallback(() => {
    fetch("/api/admin/contact").then((r) => (r.ok ? r.json() : { messages: [] })).then((d) => setAcontact(d.messages ?? [])).catch(() => {});
  }, []);
  async function markContactRead(id: string) {
    const res = await fetch("/api/admin/contact", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (res.ok) loadAdminContact();
  }

  useEffect(() => { if (authed) loadStats(); }, [authed, tab, loadStats]);
  useEffect(() => { if (authed && tab === 7) loadSupport(); }, [authed, tab, loadSupport]);
  useEffect(() => { if (authed && tab === 0) loadStores(); }, [authed, tab, loadStores]);
  useEffect(() => { if (authed && tab === 1) load(); }, [authed, tab, load]);
  useEffect(() => { if (authed && tab === 2) loadPayments(); }, [authed, tab, loadPayments]);
  useEffect(() => { if (authed && tab === 3) loadPayouts(); }, [authed, tab, loadPayouts]);
  useEffect(() => { if (authed && tab === 4) loadOrders(); }, [authed, tab, loadOrders]);
  useEffect(() => { if (authed && tab === 5) loadUsers(); }, [authed, tab, loadUsers]);
  useEffect(() => { if (authed && tab === 6 && !setg) fetch("/api/admin/settings").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && d.accounts) setSetg(d); }).catch(() => {}); }, [authed, tab, setg]);
  useEffect(() => { if (authed && tab === 8) loadAdminQuestions(); }, [authed, tab, loadAdminQuestions]);
  useEffect(() => { if (authed && tab === 9) loadAdminReviews(); }, [authed, tab, loadAdminReviews]);
  useEffect(() => { if (authed && tab === 10) loadAdminContact(); }, [authed, tab, loadAdminContact]);

  // Lit le jeton Turnstile si le captcha est activé (widget présent dans le DOM).
  function captchaToken(): string {
    if (typeof document === "undefined") return "";
    const el = document.querySelector('[name="cf-turnstile-response"]') as HTMLInputElement | null;
    return el?.value ?? "";
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    const captcha = captchaToken();
    if (CAPTCHA_SITEKEY && !captcha) { setLoginErr(t.captchaWait); return; }
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: uname, password: pwd, captcha }),
    });
    if (res.ok) {
      const d = await res.json().catch(() => ({}));
      setPwd("");
      if (d.need2fa) { setStage("2fa"); setCode(""); }
      else setAuthed(true);
    }
    else if (res.status === 500) { setConfigured(false); }
    else if (res.status === 429) { setLoginErr(t.tooMany); }
    else if (res.status === 400) { setLoginErr(t.captchaWait); }
    else { setLoginErr(t.badPass); }
  }

  async function verify2fa(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    const res = await fetch("/api/admin/2fa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (res.ok) { setAuthed(true); setCode(""); }
    else if (res.status === 429) { setLoginErr(t.tooMany); }
    else if (res.status === 401 && stage === "2fa") {
      // soit code faux, soit pré-session expirée
      const d = await res.json().catch(() => ({}));
      if (d.error === "NO_PREAUTH") { setStage("pw"); setLoginErr(t.tooMany); }
      else setLoginErr(t.badCode);
    }
    else { setLoginErr(t.badCode); }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
    setStage("pw");
  }

  async function act(id: string, action: "approve" | "reject") {
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) { setPend((x) => x.filter((p) => p.id !== id)); flash(action === "approve" ? t.approved : t.rejected); }
    else { flash("Erreur"); }
  }

  async function actPay(id: string, action: "confirm" | "reject") {
    const res = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) { setPays((x) => x.filter((p) => p.id !== id)); flash(action === "confirm" ? t.payConfirmed : t.payRejected); }
    else { flash("Erreur"); }
  }

  async function actOrder(id: string, action: "confirm" | "reject") {
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) { setOrds((x) => x.filter((o) => o.id !== id)); flash(action === "confirm" ? t.orderConfirmed : t.orderRejected); }
    else { flash("Erreur"); }
  }

  async function markStore(id: string, action: "approve" | "suspend" | "verify" | "reject-verification") {
    const res = await fetch("/api/admin/stores", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action }) });
    if (!res.ok) { flash("Erreur"); return; }
    setStrs((x) => x.map((s) => {
      if (s.id !== id) return s;
      if (action === "approve") return { ...s, status: "ACTIVE" };
      if (action === "suspend") return { ...s, status: "SUSPENDED" };
      if (action === "verify") return { ...s, verified: true, verificationStatus: "VERIFIED" };
      return { ...s, verified: false, verificationStatus: "REJECTED" };
    }));
    flash(action === "approve" ? t.storeApproved : action === "suspend" ? t.storeSuspended : action === "verify" ? t.storeVerified : t.storeVerifRejected);
  }

  async function msgStore(storeId: string) {
    const message = typeof window !== "undefined" ? window.prompt(t.msgPrompt) : "";
    if (!message) return;
    const res = await fetch("/api/admin/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ storeId, message }) });
    flash(res.ok ? t.msgSent : "Erreur");
  }

  async function markUser(id: string, action: "ban" | "unban" | "makeSeller" | "makeBuyer") {
    const res = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action }) });
    if (!res.ok) { flash("Erreur"); return; }
    setUsrs((x) => x.map((u) => {
      if (u.id !== id) return u;
      if (action === "ban") return { ...u, status: "banned" };
      if (action === "unban") return { ...u, status: "active" };
      if (action === "makeSeller") return { ...u, role: "SELLER" };
      return { ...u, role: "BUYER" };
    }));
    flash(t.saved);
  }

  async function refundOrder(id: string) {
    if (typeof window !== "undefined" && !window.confirm(t.refundConfirm)) return;
    const res = await fetch("/api/admin/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action: "refund" }) });
    if (res.ok) { setPaidOrds((x) => x.filter((o) => o.id !== id)); flash(t.refundDone); }
    else { flash("Erreur"); }
  }

  async function replySupport(userId: string, body: string) {
    const res = await fetch("/api/admin/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId, body }) });
    if (res.ok) { loadSupport(); flash(t.msgSent); }
    else { flash("Erreur"); }
  }

  async function markPaid(id: string, reference: string) {
    const res = await fetch("/api/admin/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, reference }),
    });
    if (res.ok) { setPous((x) => x.map((p) => (p.id === id ? { ...p, status: "PAID", reference: reference || null } : p))); flash(t.pouDone); }
    else { flash("Erreur"); }
  }

  const langSeg = (
    <div className="seg" role="group" aria-label="Langue / اللغة">
      <button aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>FR</button>
      <button aria-pressed={lang === "ar"} onClick={() => setLang("ar")}>AR</button>
    </div>
  );

  // ----- Écran de connexion admin -----
  if (authed !== true) {
    return (
      <div className="auth-wrap">
        <div className="dtop" style={{ marginBottom: 20 }}>
          <Link className="brand" href="/"><Logo /><span><b>Dizy<em>.</em></b><small>ADMIN</small></span></Link>
          {langSeg}
        </div>
        <h1 style={{ fontSize: 22 }}>{stage === "2fa" ? t.twofaTitle : t.loginTitle}</h1>
        <p className="k" style={{ marginTop: 4 }}>{stage === "2fa" ? t.twofaSub : t.loginSub}</p>
        {!configured ? (
          <p className="err" style={{ marginTop: 16 }}>{t.notConfigured}</p>
        ) : stage === "2fa" ? (
          <form className="col" onSubmit={verify2fa}>
            {loginErr ? <p className="err">{loginErr}</p> : null}
            <label>{t.code}
              <input
                type="text" inputMode="numeric" autoComplete="one-time-code"
                value={code} onChange={(e) => setCode(e.target.value)} required autoFocus
                maxLength={14} style={{ letterSpacing: 2 }}
              />
            </label>
            <button className="btn" type="submit">{t.verify}</button>
          </form>
        ) : (
          <form className="col" onSubmit={login}>
            {loginErr ? <p className="err">{loginErr}</p> : null}
            {HAS_USERNAME ? (
              <label>{t.username}
                <input type="text" autoComplete="username" value={uname} onChange={(e) => setUname(e.target.value)} required autoFocus />
              </label>
            ) : null}
            <label>{t.pass}
              <input type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} required autoFocus={!HAS_USERNAME} />
            </label>
            {CAPTCHA_SITEKEY ? <div className="cf-turnstile" data-sitekey={CAPTCHA_SITEKEY} data-theme="light" style={{ marginTop: 4 }} /> : null}
            <button className="btn" type="submit" disabled={authed === null}>{t.enter}</button>
          </form>
        )}
      </div>
    );
  }

  const empty = (h: string) => <div className="card"><div className="empty">{I("check")}<b>{h}</b><span>{t.none}</span></div></div>;

  function ProductsTab() {
    if (listStatus === "loading") return <SkeletonList rows={5} />;
    if (pend.length === 0) return empty(t.pendingProducts);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {pend.map((p) => (
          <div key={p.id} className="card" style={{ gap: 12 }}>
            <div>
              <b style={{ fontSize: 16 }}>{p.title}</b>
              <div className="k" style={{ fontSize: 13, marginTop: 2 }}>{p.storeName ?? "—"} · {money(p.price)}</div>
            </div>
            {p.description ? <p className="note" style={{ margin: 0, whiteSpace: "pre-wrap" }}>{p.description.slice(0, 400)}</p> : null}

            {p.previewUrls && p.previewUrls.length > 0 ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {p.previewUrls.slice(0, 5).map((u, i) => (
                  <a key={i} href={u} target="_blank" rel="noopener noreferrer">
                    <img src={u} alt="" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8, border: "1px solid var(--bd)" }} />
                  </a>
                ))}
              </div>
            ) : null}

            {/* Le livrable réel : ce que recevra l'acheteur. L'admin doit l'ouvrir pour vérifier. */}
            {p.hasFile && p.fileUrl ? (
              <a className="btn s" href={p.fileUrl} target="_blank" rel="noopener noreferrer" style={{ alignSelf: "flex-start" }}>
                {I("dl")}{p.fileIsExternal ? (lang === "ar" ? "فتح رابط المنتج (تحقّق أنه يعمل)" : "Ouvrir le lien (vérifier qu'il marche)") : (lang === "ar" ? "تحميل ملف المنتج (تحقّق منه)" : "Télécharger le fichier (vérifier)")}
              </a>
            ) : (
              <span className="chip wa" style={{ alignSelf: "flex-start" }}>{lang === "ar" ? "⚠ لا يوجد ملف ولا رابط — منتج غير مكتمل" : "⚠ Aucun fichier ni lien — produit incomplet"}</span>
            )}

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", borderTop: "1px solid var(--bd)", paddingTop: 12 }}>
              <button className="btn s" onClick={() => act(p.id, "approve")}>{t.approve}</button>
              <button className="btn o s" onClick={() => act(p.id, "reject")}>{t.reject}</button>
              {p.storeId ? <button className="btn o s" onClick={() => msgStore(p.storeId!)}>{lang === "ar" ? "مراسلة البائع" : "Message au vendeur"}</button> : null}
            </div>
          </div>
        ))}
      </div>
    );
  }

  function PaymentsTab() {
    if (payStatus === "loading") return <SkeletonList rows={5} />;
    if (pays.length === 0) return empty(t.pendingPay);
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cStore}</th><th>{t.cMethod}</th><th>{t.cRef}</th><th>{t.cReceipt}</th><th>{t.cAmount}</th><th></th></tr></thead>
          <tbody>
            {pays.map((p) => (
              <tr key={p.id}>
                <td>{p.storeName ?? "—"}</td>
                <td>{p.method}</td>
                <td dir="ltr">{p.reference}</td>
                <td>{p.receiptUrl ? <a className="btn o s" href={p.receiptUrl} target="_blank" rel="noopener noreferrer">{t.viewDoc}</a> : <span className="k">—</span>}</td>
                <td className="n">{money(p.amount)}</td>
                <td className="n">
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="btn s" onClick={() => actPay(p.id, "confirm")}>{t.confirmPay}</button>
                    <button className="btn o s" onClick={() => actPay(p.id, "reject")}>{t.reject}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    );
  }

  function OrdersTab() {
    if (ordStatus === "loading") return <SkeletonList rows={5} />;
    const paidBlock = paidOrds.length > 0 ? (
      <div className="card">
        <h2 style={{ fontSize: 16 }}>{t.paidOrders}</h2>
        <div className="tw"><table>
          <thead><tr><th>{t.cProd}</th><th>{t.cBuyer}</th><th>{t.cAmount}</th><th></th></tr></thead>
          <tbody>
            {paidOrds.map((o) => (
              <tr key={o.id}>
                <td>{o.title ?? "—"}</td>
                <td dir="ltr">{o.buyerEmail ?? "—"}</td>
                <td className="n">{money(o.amount)}</td>
                <td className="n"><button className="btn o s" onClick={() => refundOrder(o.id)}>{t.refundBtn}</button></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    ) : null;
    if (ords.length === 0) return <>{empty(t.pendingOrders)}{paidBlock}</>;
    return (
      <>
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cProd}</th><th>{t.cBuyer}</th><th>{t.cMethod}</th><th>{t.cRef}</th><th>{t.cReceipt}</th><th>{t.cAmount}</th><th></th></tr></thead>
          <tbody>
            {ords.map((o) => (
              <tr key={o.id}>
                <td>{o.title ?? "—"}</td>
                <td dir="ltr">{o.buyerEmail ?? "—"}</td>
                <td>{o.method}</td>
                <td dir="ltr">{o.reference}</td>
                <td>{o.receiptUrl ? <a href={o.receiptUrl} target="_blank" rel="noopener noreferrer"><img src={o.receiptUrl} alt="reçu" style={{ height: 40, width: 40, objectFit: "cover", borderRadius: 6, border: "1px solid var(--bd)" }} /></a> : <span className="k">—</span>}</td>
                <td className="n">{money(o.amount)}</td>
                <td className="n">
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="btn s" onClick={() => actOrder(o.id, "confirm")}>{t.confirmPay}</button>
                    <button className="btn o s" onClick={() => actOrder(o.id, "reject")}>{t.reject}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
      {paidBlock}
      </>
    );
  }

  function UsersTab() {
    if (usrStatus === "loading") return <SkeletonList rows={5} />;
    if (usrs.length === 0) return <div className="card"><div className="empty">{I("user")}<b>{t.usersTitle}</b><span>{t.usersEmpty}</span></div></div>;
    const roleLabel = (r: string) => (r === "SELLER" ? t.roleSeller : r === "ADMIN" ? t.roleAdmin : t.roleBuyer);
    const fmt = (d: string) => { try { return new Date(d).toLocaleDateString(lang === "ar" ? "ar-DZ-u-nu-latn" : "fr-FR", { day: "numeric", month: "short", year: "numeric" }); } catch { return "—"; } };
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cName}</th><th>{t.cEmail}</th><th>{t.cRole}</th><th>{t.cStatus}</th><th></th></tr></thead>
          <tbody>
            {usrs.map((u) => (
              <tr key={u.id}>
                <td>{u.fullName || "—"}<br /><span className="k" style={{ fontSize: 12 }}>{fmt(u.createdAt)}</span></td>
                <td dir="ltr">{u.email}</td>
                <td><span className={"chip " + (u.role === "ADMIN" ? "er" : u.role === "SELLER" ? "ok" : "mu")}>{roleLabel(u.role)}</span></td>
                <td>{u.status === "banned" ? <span className="chip er">{t.banned}</span> : <span className="chip ok">OK</span>}</td>
                <td className="n" style={{ whiteSpace: "nowrap" }}>
                  {u.role !== "ADMIN" ? (
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", flexWrap: "wrap" }}>
                      {u.status === "banned"
                        ? <button className="btn s" onClick={() => markUser(u.id, "unban")}>{t.unbanBtn}</button>
                        : <button className="btn o s" onClick={() => markUser(u.id, "ban")}>{t.banBtn}</button>}
                      {u.role === "BUYER"
                        ? <button className="btn o s" onClick={() => markUser(u.id, "makeSeller")}>{t.toSeller}</button>
                        : <button className="btn o s" onClick={() => markUser(u.id, "makeBuyer")}>{t.toBuyer}</button>}
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    );
  }

  function PayoutsTab() {
    if (pouStatus === "loading") return <SkeletonList rows={5} />;
    if (pous.length === 0) return <div className="card"><div className="empty">{I("wallet")}<b>{t.pendingPayouts}</b><span>{t.noPayouts}</span></div></div>;
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cStore}</th><th>{t.cAmount}</th><th>{t.cMethod}</th><th>{t.cAccount}</th><th>{t.cRef}</th><th></th></tr></thead>
          <tbody>
            {pous.map((p) => (
              <tr key={p.id}>
                <td>{p.storeName ?? "—"}</td>
                <td className="n">{money(p.amount)}</td>
                <td>{p.method}</td>
                <td dir="ltr">{p.accountInfo}</td>
                <td dir="ltr">{p.reference || (p.status === "PAID" ? "—" : "")}</td>
                <td className="n">
                  {p.status === "PAID"
                    ? <span className="chip ok">{t.pouPaid}</span>
                    : <button className="btn s" onClick={() => markPaid(p.id, (typeof window !== "undefined" ? window.prompt(t.refPrompt) : "") || "")}>{t.payNow}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    );
  }

  function StoresTab() {
    if (strStatus === "loading") return <SkeletonList rows={5} />;
    if (strs.length === 0) return <div className="card"><div className="empty">{I("store")}<b>{t.pendingStores}</b><span>{t.noStores}</span></div></div>;
    const badge = (s: string) => s === "ACTIVE" ? "ok" : s === "SUSPENDED" ? "er" : "wa";
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cStore}</th><th>{t.cOwner}</th><th>{t.cStatus}</th><th>{t.kyc}</th><th></th></tr></thead>
          <tbody>
            {strs.map((s) => (
              <tr key={s.id}>
                <td>{s.name}{s.verified ? <span style={{ color: "var(--pri)", marginInlineStart: 6 }}>✔</span> : null}<br /><span className="k" dir="ltr" style={{ fontSize: 12 }}>/boutique/{s.slug}</span></td>
                <td dir="ltr">{s.ownerEmail}</td>
                <td><span className={"chip " + badge(s.status)}>{s.status}</span></td>
                <td>
                  <span className={"chip " + (s.verified ? "ok" : s.verificationStatus === "PENDING" ? "wa" : s.verificationStatus === "REJECTED" ? "er" : "mu")}>{s.verificationStatus}</span>
                  {s.docUrl ? <><br /><a className="k" href={s.docUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>{t.viewDoc}</a></> : null}
                </td>
                <td className="n" style={{ whiteSpace: "nowrap" }}>
                  <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    {s.status !== "ACTIVE" ? <button className="btn s" onClick={() => markStore(s.id, "approve")}>{t.approveStore}</button> : null}
                    {s.status !== "SUSPENDED" ? <button className="btn o s" onClick={() => markStore(s.id, "suspend")}>{t.suspendStore}</button> : null}
                    {!s.verified ? <button className="btn s" onClick={() => markStore(s.id, "verify")}>{t.verifyBtn}</button> : null}
                    {s.verificationStatus === "PENDING" ? <button className="btn o s" onClick={() => markStore(s.id, "reject-verification")}>{t.rejectVerif}</button> : null}
                    <button className="btn o s" onClick={() => msgStore(s.id)}>{t.msgOwner}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    );
  }

  function SupportTab() {
    if (supStatus === "loading") return <SkeletonList rows={5} />;
    if (threads.length === 0) return <div className="card"><div className="empty">{I("chat")}<b>{t.supportTitle}</b><span>{t.supportEmpty}</span></div></div>;
    return (
      <div className="col" style={{ gap: 12 }}>
        {threads.map((th) => (
          <div key={th.userId} className="card">
            <b dir="ltr" style={{ fontSize: 14 }}>{th.email}</b>
            <div className="col" style={{ gap: 6, margin: "8px 0" }}>
              {th.messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.fromAdmin ? "flex-end" : "flex-start", maxWidth: "80%", background: m.fromAdmin ? "var(--pk,#fb5e12)" : "var(--bg2,#f0f0f0)", color: m.fromAdmin ? "#fff" : "inherit", padding: "6px 12px", borderRadius: 12, fontSize: 14 }}>{m.body}</div>
              ))}
            </div>
            <form className="row" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); const el = e.currentTarget.elements.namedItem("r") as HTMLInputElement; const v = el.value.trim(); if (v) { replySupport(th.userId, v); el.value = ""; } }}>
              <input name="r" placeholder={t.replyPrompt} style={{ flex: 1 }} />
              <button className="btn s" type="submit">{t.reply}</button>
            </form>
          </div>
        ))}
      </div>
    );
  }

  async function aqAction(id: string, action: "hide" | "unhide" | "delete") {
    if (action === "delete" && typeof window !== "undefined" && !window.confirm(lang === "ar" ? "حذف هذا السؤال نهائيًا؟" : "Supprimer définitivement cette question ?")) return;
    const res = await fetch("/api/admin/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action }) });
    if (res.ok) loadAdminQuestions();
    else flash("Erreur");
  }

  function QuestionsAdminTab() {
    if (aqStatus === "loading") return <SkeletonList rows={5} />;
    if (aqs.length === 0) return <div className="card"><div className="empty">{I("chat")}<b>{lang === "ar" ? "لا توجد أسئلة" : "Aucune question"}</b></div></div>;
    return (
      <div className="col" style={{ gap: 12 }}>
        {aqs.map((q) => (
          <div key={q.id} className="card" style={{ gap: 6, opacity: q.status === "HIDDEN" ? 0.6 : 1 }}>
            <div className="row" style={{ justifyContent: "space-between", gap: 8 }}>
              <b style={{ fontSize: 14 }}>{q.productTitle}</b>
              {q.status === "HIDDEN" ? <span className="chip er">{lang === "ar" ? "مخفي" : "Masqué"}</span> : q.answer ? <span className="chip ok">{lang === "ar" ? "مُجاب" : "Répondu"}</span> : <span className="chip wa">{lang === "ar" ? "مفتوح" : "Ouvert"}</span>}
            </div>
            <p style={{ margin: 0 }}><b>{q.askerName}:</b> {q.question}</p>
            {q.answer ? <p className="k" style={{ margin: "2px 0 0", paddingInlineStart: 12, borderInlineStart: "2px solid var(--bd)" }}>{q.answer}</p> : null}
            <div className="row" style={{ gap: 8, justifyContent: "flex-start", marginTop: 4 }}>
              {q.status === "HIDDEN"
                ? <button className="btn o s" onClick={() => aqAction(q.id, "unhide")}>{lang === "ar" ? "إظهار" : "Réafficher"}</button>
                : <button className="btn o s" onClick={() => aqAction(q.id, "hide")}>{lang === "ar" ? "إخفاء" : "Masquer"}</button>}
              <button className="btn o s" onClick={() => aqAction(q.id, "delete")}>{lang === "ar" ? "حذف" : "Supprimer"}</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  function StatsStrip() {
    if (!stats) return null;
    const cell = (k: string, v: string) => (
      <div className="card" style={{ padding: "12px 14px", minWidth: 0 }}>
        <span className="k" style={{ fontSize: 12, display: "block" }}>{k}</span>
        <b style={{ fontSize: 18 }}>{v}</b>
      </div>
    );
    return (
      <section className="g4" style={{ marginBottom: 16 }}>
        {cell(t.statRevenue, money(stats.revenue))}
        {cell(t.statCommission, money(stats.commission))}
        {cell(t.statSellers, String(stats.sellers))}
        {cell(t.statOrders, String(stats.paidOrders))}
      </section>
    );
  }

  // ----- Panneau admin (connecté) -----
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "20px" }}>
      <div className="dtop" style={{ marginBottom: 20 }}>
        <Link className="brand" href="/"><Logo /><span><b>Dizy<em>.</em></b><small>ADMIN</small></span></Link>
        <div className="tools" style={{ display: "flex", gap: 10 }}>
          <Link className="btn o s" href="/">{I("store")}{t.site}</Link>
          {langSeg}
          <button className="btn o s" onClick={logout}>{t.logout}</button>
        </div>
      </div>
      <h1 style={{ fontSize: 24 }}>{t.title}</h1>
      <p className="k" style={{ marginTop: 4 }}>{t.sub}</p>
      <StatsStrip />
      <div className="pills" style={{ margin: "16px 0" }}>
        {t.tabs.map((x, i) => <button key={i} aria-pressed={tab === i} onClick={() => setTab(i)}>{x}</button>)}
      </div>
      {tab === 0 && <StoresTab />}
      {tab === 1 && <ProductsTab />}
      {tab === 2 && <PaymentsTab />}
      {tab === 3 && <PayoutsTab />}
      {tab === 4 && <OrdersTab />}
      {tab === 5 && <UsersTab />}
      {tab === 6 && (
        setg === null ? (
          <SkeletonList rows={5} />
        ) : (
          <form className="card col" style={{ maxWidth: 640 }} onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const meth = ["BARIDIMOB", "RIP", "REDOTPAY"] as const;
            const accounts: Record<string, { number: string; holder: string }> = {};
            for (const k of meth) accounts[k] = { number: String(f.get(k + "_n") || ""), holder: String(f.get(k + "_h") || "") };
            const note = String(f.get("note") || "");
            const subscriptionPrice = Number(f.get("price") || 4000);
            setSavingSetg(true);
            try {
              const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accounts, note, subscriptionPrice }) });
              const d = await res.json().catch(() => null);
              if (res.ok && d) { setSetg({ accounts: d.accounts, note: d.note ?? "", subscriptionPrice: d.subscriptionPrice ?? subscriptionPrice }); flash(t.saved); }
              else flash(d?.message || d?.error || "Erreur");
            } finally { setSavingSetg(false); }
          }}>
            <h2 style={{ fontSize: 17 }}>{t.settings}</h2>
            <label>{t.priceLbl}<input name="price" type="number" defaultValue={setg.subscriptionPrice} inputMode="numeric" /></label>
            <h3 style={{ fontSize: 15, margin: "4px 0 0" }}>{t.accounts}</h3>
            <p className="note" style={{ margin: 0 }}>{t.accHint}</p>
            {([["BARIDIMOB", "BaridiMob"], ["RIP", "RIP"], ["REDOTPAY", "RedotPay"]] as const).map(([key, label]) => (
              <div key={key} className="card" style={{ gap: 10, padding: 14 }}>
                <b style={{ fontSize: 14 }}>{label}</b>
                <label>{t.accNumber}<input name={key + "_n"} dir="ltr" defaultValue={setg.accounts?.[key]?.number || ""} /></label>
                <label>{t.accHolder}<input name={key + "_h"} defaultValue={setg.accounts?.[key]?.holder || ""} /></label>
              </div>
            ))}
            <label>{t.accNote}<textarea name="note" defaultValue={setg.note || ""} style={{ minHeight: 70 }} /></label>
            <button className="btn" type="submit" disabled={savingSetg} style={{ justifySelf: "start" }}>{savingSetg ? "…" : t.save}</button>
          </form>
        )
      )}
      {tab === 7 && <SupportTab />}
      {tab === 8 && <QuestionsAdminTab />}
      {tab === 9 && (
        arev.length === 0 ? empty(lang === "ar" ? "لا تقييمات متاجر بعد" : "Aucun avis de boutique")
        : <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {arev.map((rv) => (
              <div key={rv.id} className="card" style={{ gap: 8, opacity: rv.hidden ? 0.6 : 1 }}>
                <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ color: "#d9a21b" }}>{"★".repeat(rv.rating)}<span style={{ color: "var(--bd)" }}>{"★".repeat(5 - rv.rating)}</span></span>
                  <span className="k" style={{ fontSize: 13 }}>{rv.buyerName || "—"} · {rv.storeName || "—"}</span>
                </div>
                {rv.comment ? <p style={{ margin: 0 }}>{rv.comment}</p> : <span className="k">—</span>}
                <div className="row" style={{ gap: 8 }}>
                  <button className={"btn s" + (rv.hidden ? "" : " o")} onClick={() => toggleReviewHidden(rv.id, !rv.hidden)}>
                    {rv.hidden ? (lang === "ar" ? "إظهار" : "Réafficher") : (lang === "ar" ? "إخفاء" : "Masquer")}
                  </button>
                  {rv.storeSlug ? <Link className="btn s o" href={`/boutique/${rv.storeSlug}`} target="_blank">{lang === "ar" ? "المتجر" : "Boutique"}</Link> : null}
                </div>
              </div>
            ))}
          </div>
      )}
      {tab === 10 && (
        acontact.length === 0 ? empty(lang === "ar" ? "لا رسائل بعد" : "Aucun message")
        : <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {acontact.map((m) => (
              <div key={m.id} className="card" style={{ gap: 8, opacity: m.read ? 0.65 : 1 }}>
                <div className="row" style={{ justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                  <b>{m.name}</b>
                  <span className="k" dir="ltr">{m.email}</span>
                </div>
                <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{m.message}</p>
                <div className="row" style={{ gap: 8 }}>
                  <a className="btn s" href={`mailto:${m.email}?subject=${encodeURIComponent((lang === "ar" ? "ردّ من ديزي" : "Réponse Dizy"))}`}>{lang === "ar" ? "ردّ بالإيميل" : "Répondre par email"}</a>
                  {!m.read ? <button className="btn s o" onClick={() => markContactRead(m.id)}>{lang === "ar" ? "تحديد كمقروء" : "Marquer lu"}</button> : null}
                </div>
              </div>
            ))}
          </div>
      )}
      {toast ? <div id="toast" className="on">{toast}</div> : null}
    </div>
  );
}
