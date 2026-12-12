"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { DASH } from "@/lib/i18n/dash";
import { Logo } from "@/components/Logo";
import { NotifBell } from "@/components/NotifBell";
import { MarkdownField } from "@/components/MarkdownField";
import { SkeletonList } from "@/components/Skeleton";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { SellerStoreReviews } from "@/components/SellerStoreReviews";
import { SellerCoupons } from "@/components/SellerCoupons";
import { IC } from "@/lib/icons";
import { CATS } from "@/lib/data";

type DTier = { id?: string; name: string; price: number; license: string | null };
type DProd = { id: string; title: string; catIndex: number; price: number; status: string; description: string | null; license: string | null; sampleUrl: string | null; fileFormat: string | null; fileSize: string | null; tags: string[]; faq: { q: string; a: string }[]; tiers: DTier[]; pwywMin: number | null };

// Vercel limite le corps d'une requête à ~4,5 Mo : on refuse plus gros côté client avec un message utile.
const MAX_UPLOAD = 4.5 * 1024 * 1024;
const catIndexOf = (key: string | null) => {
  const i = CATS.findIndex((c) => c.key === key);
  return i < 0 ? 0 : i;
};

// Mappe un produit renvoyé par l'API vers la forme interne du tableau de bord (avec paliers, licence, etc.).
const toDProd = (p: any): DProd => ({
  id: p.id,
  title: p.title,
  catIndex: catIndexOf(p.catKey),
  price: p.price,
  status: p.status,
  description: p.description ?? null,
  license: p.license ?? null,
  sampleUrl: p.sampleUrl ?? null,
  fileFormat: p.fileFormat ?? null,
  fileSize: p.fileSize ?? null,
  tags: Array.isArray(p.tags) ? p.tags : [],
  faq: Array.isArray(p.faq) ? p.faq : [],
  tiers: Array.isArray(p.tiers) ? p.tiers : [],
  pwywMin: p.pwywMin ?? null,
});

// Dimensions d'image recommandées par type de produit (pour un affichage homogène du marketplace).
type ImgSpec = { ratio: string; ar: string; fr: string };
const IMG_SPEC: Record<string, ImgSpec> = {
  ebooks: { ratio: "2 / 3", ar: "غلاف كتاب — عموديّ 2:3 (مثال 1200×1800)", fr: "Couverture livre — portrait 2:3 (ex. 1200×1800)" },
  islamic: { ratio: "2 / 3", ar: "غلاف — عموديّ 2:3 (مثال 1200×1800)", fr: "Couverture — portrait 2:3 (ex. 1200×1800)" },
  kids: { ratio: "2 / 3", ar: "غلاف — عموديّ 2:3 (مثال 1200×1800)", fr: "Couverture — portrait 2:3 (ex. 1200×1800)" },
  courses: { ratio: "16 / 9", ar: "دورة — أفقيّ 16:9 (مثال 1280×720)", fr: "Cours — paysage 16:9 (ex. 1280×720)" },
  video: { ratio: "16 / 9", ar: "فيديو — أفقيّ 16:9 (مثال 1280×720)", fr: "Vidéo — paysage 16:9 (ex. 1280×720)" },
  code: { ratio: "16 / 9", ar: "لقطة شاشة — أفقيّ 16:9 (مثال 1600×900)", fr: "Capture — paysage 16:9 (ex. 1600×900)" },
  software: { ratio: "16 / 9", ar: "لقطة شاشة — أفقيّ 16:9 (مثال 1600×900)", fr: "Capture — paysage 16:9 (ex. 1600×900)" },
  icons: { ratio: "1 / 1", ar: "أيقونات — مربّع 1:1 (مثال 1000×1000)", fr: "Icônes — carré 1:1 (ex. 1000×1000)" },
  audio: { ratio: "1 / 1", ar: "غلاف صوتي — مربّع 1:1 (مثال 1400×1400)", fr: "Pochette — carré 1:1 (ex. 1400×1400)" },
  fonts: { ratio: "3 / 2", ar: "عيّنة خطّ — أفقيّ 3:2 (مثال 1500×1000)", fr: "Spécimen — paysage 3:2 (ex. 1500×1000)" },
  giftcards: { ratio: "8 / 5", ar: "بطاقة — أفقيّ ~1.6:1 (مثال 1600×1000)", fr: "Carte — ~1,6:1 (ex. 1600×1000)" },
  accounts: { ratio: "3 / 2", ar: "أفقيّ 3:2 (مثال 1500×1000)", fr: "Paysage 3:2 (ex. 1500×1000)" },
};
const IMG_DEFAULT: ImgSpec = { ratio: "4 / 3", ar: "أفقيّ 4:3 (مثال 1600×1200)", fr: "Paysage 4:3 (ex. 1600×1200)" };

const PAGES = ["overview", "products", "orders", "customers", "earnings", "analytics", "reviews", "store", "questions", "coupons"];
const ICN = ["grid", "box", "cart", "user", "wallet", "clock", "star", "store", "chat", "note"];
const LOCK = ["products", "orders", "customers", "earnings", "analytics", "reviews"];

const SUBMETHODS: { v: string; fr: string; ar: string }[] = [
  { v: "RIP", fr: "RIP (virement bancaire)", ar: "RIP (تحويل بنكي)" },
  { v: "BARIDIMOB", fr: "BaridiMob", ar: "بريدي موب" },
  { v: "REDOTPAY", fr: "RedotPay", ar: "RedotPay" },
];
const mapSubStatus = (s: string): Sub => (s === "ACTIVE" ? "active" : s === "PENDING" ? "pending" : "none");

type Sub = "none" | "pending" | "active" | "expiring";
const I = (k: string) => <svg className="i" viewBox="0 0 24 24"><path d={IC[k]} /></svg>;

export default function Dashboard() {
  const { lang, setLang, money } = useLang();
  const router = useRouter();
  const t = DASH[lang];
  const cur = lang === "ar" ? "د.ج" : "DZD";

  const [page, setPage] = useState("overview");
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fileMode, setFileMode] = useState<"file" | "link">("file");
  const [newPct, setNewPct] = useState(0);
  const [newCat, setNewCat] = useState<string>(CATS[0]?.key ?? ""); // catégorie choisie dans le formulaire d'ajout (pour l'indice de dimensions)
  const [draft, setDraft] = useState<Record<string, string> | null>(null); // brouillon de produit en cours
  const [hasDraft, setHasDraft] = useState(false);
  const DRAFT_KEY = "dizy_product_draft";
  const readDraft = (): Record<string, string> | null => { try { const r = localStorage.getItem(DRAFT_KEY); return r ? JSON.parse(r) : null; } catch { return null; } };
  const saveDraft = (formEl: HTMLFormElement) => {
    try {
      const f = new FormData(formEl);
      const d: Record<string, string> = {};
      ["n", "c", "p", "d", "ff", "fsz", "lic", "sample", "tags", "faq", "tiers_txt", "pwyw", "keys"].forEach((k) => { d[k] = String(f.get(k) ?? ""); });
      if (d.n || d.d || d.p || d.tiers_txt) { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); setHasDraft(true); }
    } catch {}
  };
  const clearDraft = () => { try { localStorage.removeItem(DRAFT_KEY); } catch {} setHasDraft(false); setDraft(null); };
  const openAdd = () => { const d = readDraft(); setDraft(d); setNewCat(d?.c || CATS[0]?.key || ""); setAdding(true); setPage("products"); };
  useEffect(() => { if (readDraft()) setHasDraft(true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  // Mesure la complétude de l'annonce (encourage des fiches riches).
  function computeComplete(formEl: HTMLFormElement) {
    const f = new FormData(formEl);
    const has = (k: string) => String(f.get(k) || "").trim().length > 0;
    const imgEl = formEl.elements.namedItem("images") as HTMLInputElement | null;
    const checks = [
      has("n"), Number(f.get("p")) > 0, String(f.get("d") || "").trim().length > 20,
      Boolean(imgEl?.files?.length), has("ff") || has("fsz"), has("lic"),
      has("tags"), has("faq") || has("sample"),
    ];
    setNewPct(Math.round((checks.filter(Boolean).length / checks.length) * 100));
  }
  const [editFileMode, setEditFileMode] = useState<"keep" | "file" | "link">("keep");
  const [prods, setProds] = useState<DProd[]>([]);
  const [editProd, setEditProd] = useState<DProd | null>(null);

  async function delProduct(p: DProd) {
    if (typeof window !== "undefined" && !window.confirm(lang === "ar" ? `حذف «${p.title}»؟` : `Supprimer « ${p.title} » ?`)) return;
    const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    const d = await res.json().catch(() => null);
    if (res.ok) {
      if (d?.archived) { setProds((x) => x.map((q) => (q.id === p.id ? { ...q, status: "REJECTED" } : q))); flash(lang === "ar" ? "له مبيعات، فأُزيل من الكتالوج (محفوظ للسجل)." : "A des ventes : retiré du catalogue (conservé pour l'historique)."); }
      else { setProds((x) => x.filter((q) => q.id !== p.id)); flash(lang === "ar" ? "تم الحذف." : "Supprimé."); }
      loadOverview();
    } else { flash("Erreur"); }
  }

  // Charge les produits réels de la boutique du vendeur.
  useEffect(() => {
    let on = true;
    fetch("/api/products?mine=1")
      .then((r) => r.json())
      .then((d) => {
        if (!on) return;
        const list: DProd[] = (d.products ?? []).map((p: any) => toDProd(p));
        setProds(list);
      })
      .catch(() => {});
    return () => {
      on = false;
    };
  }, []);
  const [sub, setSub] = useState<Sub>("none");
  const [subLoaded, setSubLoaded] = useState(false);
  const [exp, setExp] = useState(0);
  const [rnp, setRnp] = useState(false);
  const [store, setStore] = useState({ name: "", user: "", desc: "", m: 0, acct: "", logo: "", banner: "" });
  const [payAcc, setPayAcc] = useState<{ accounts: Record<string, { number: string }>; note: string } | null>(null);
  const [subMethod, setSubMethod] = useState("RIP");
  const [subCopied, setSubCopied] = useState(false);
  useEffect(() => {
    let on = true;
    fetch("/api/payment-accounts").then((r) => (r.ok ? r.json() : null)).then((d) => { if (on && d && d.accounts) setPayAcc(d); }).catch(() => {});
    return () => { on = false; };
  }, []);
  const [copied, setCopied] = useState(false);
  const [verif, setVerif] = useState<{ verified: boolean; status: string }>({ verified: false, status: "NONE" });
  const loadVerif = () => fetch("/api/seller/verification").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setVerif({ verified: d.verified, status: d.status }); }).catch(() => {});
  useEffect(() => { loadVerif(); }, []);

  type Payout = { id: string; amount: number; method: string; accountInfo: string; status: string; reference: string | null; createdAt: string; processedAt: string | null };
  type Wallet = { gross: number; commission: number; net: number; withdrawn: number; pending: number; available: number; rate: number; min: number; payouts: Payout[] };
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const loadWallet = () => fetch("/api/wallet").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && typeof d.available === "number") setWallet(d); }).catch(() => {});
  useEffect(() => { loadWallet(); }, []);

  type Overview = { products: number; sales: number; revenue: number; customers: number; reviewsCount: number; avgRating: number };
  const [ov, setOv] = useState<Overview | null>(null);
  const loadOverview = () => fetch("/api/seller/overview").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && typeof d.revenue === "number") setOv(d); }).catch(() => {});
  useEffect(() => { loadOverview(); }, []);
  // Charge les données réelles selon la page ouverte.
  useEffect(() => {
    if (page === "orders" || page === "customers" || page === "overview") loadSellerOrders();
    if (page === "reviews") loadSellerReviews();
    if (page === "questions") loadSellerQuestions();
    if (page === "analytics") loadAnalytics();
    if (page === "overview") loadOverview();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  type SellerOrder = { id: string; productTitle: string; buyerName: string; buyerEmail: string; amount: number; method: string; reference: string; status: string; createdAt: string };
  type Customer = { name: string; email: string; orders: number; spent: number };
  const [sorders, setSorders] = useState<SellerOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const loadSellerOrders = () => fetch("/api/seller/orders").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) { setSorders(d.orders ?? []); setCustomers(d.customers ?? []); } }).catch(() => {});

  type SReview = { id: string; productTitle: string; rating: number; comment: string | null; sellerReply: string | null; buyerName: string; createdAt: string };
  const [sreviews, setSreviews] = useState<{ reviews: SReview[]; average: number; count: number }>({ reviews: [], average: 0, count: 0 });
  const loadSellerReviews = () => fetch("/api/seller/reviews").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setSreviews(d); }).catch(() => {});

  type SQuestion = { id: string; productTitle: string; question: string; answer: string | null; status: string; createdAt: string };
  const [squestions, setSquestions] = useState<SQuestion[]>([]);
  const loadSellerQuestions = () => fetch("/api/seller/questions").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setSquestions(d.questions ?? []); }).catch(() => {});

  type Analytics = { series: { date: string; revenue: number; sales: number }[]; revenue30: number; sales30: number };
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const loadAnalytics = () => fetch("/api/seller/analytics").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.series) setAnalytics(d); }).catch(() => {});
  const [toast, setToast] = useState("");
  const [me, setMe] = useState<{ fullName: string | null; email: string } | null>(null);

  // Charge les informations du vendeur connecté (nom, e-mail).
  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => { if (d?.user) setMe({ fullName: d.user.fullName, email: d.user.email }); })
      .catch(() => {});
  }, []);

  // Charge la boutique réelle du vendeur (nom, slug, description).
  useEffect(() => {
    fetch("/api/store")
      .then((r) => r.json())
      .then((d) => { if (d?.store) setStore((s) => ({ ...s, name: d.store.name || s.name, user: d.store.slug || s.user, desc: d.store.description || s.desc, logo: d.store.logo_url || "", banner: d.store.banner_url || "" })); })
      .catch(() => {});
  }, []);

  // Charge l'état réel de l'abonnement (verrouille/déverrouille l'espace vendeur).
  useEffect(() => {
    let on = true;
    fetch("/api/subscription")
      .then((r) => r.json())
      .then((d) => {
        if (!on) return;
        if (d?.status) setSub(d.expired ? "expiring" : mapSubStatus(d.status));
        if (d?.expiresAt) setExp(new Date(d.expiresAt).getTime());
      })
      .catch(() => {})
      .finally(() => { if (on) setSubLoaded(true); });
    return () => { on = false; };
  }, []);

  const live = sub === "active" || sub === "expiring";
  const days = () => Math.max(0, Math.ceil((exp - Date.now()) / 864e5));
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); };
  const fdate = (ms: number) => new Date(ms).toLocaleDateString(lang === "ar" ? "ar-DZ-u-nu-latn" : "fr-FR", { day: "numeric", month: "long", year: "numeric" });

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/"); router.refresh();
  }

  function subChip() {
    if (!subLoaded) return <span className="chip mu">…</span>;
    const c = { none: "mu", pending: "wa", active: "ok", expiring: "er" }[sub];
    return <span className={"chip " + c}>{t.subStatus[sub]}</span>;
  }

  function StatCard({ k, v, u }: { k: string; v: string; u?: string }) {
    return <div className="card"><span className="k">{k}</span><span className="v">{v}{u ? <small style={{ fontSize: 14, color: "var(--mut)" }}> {u}</small> : null}</span></div>;
  }
  function Empty({ h, p }: { h: string; p?: string }) {
    return <div className="empty">{I("box")}<b>{h}</b>{p ? <span>{p}</span> : null}</div>;
  }

  function SubCard() {
    if (!subLoaded) return (
      <div className="card"><div className="row"><h2 style={{ fontSize: 17 }}>{t.sub}</h2>{subChip()}</div><span className="k">…</span></div>
    );
    return (
      <div className="card">
        <div className="row"><h2 style={{ fontSize: 17 }}>{t.sub}</h2>{subChip()}</div>
        {live ? (
          <>
            <span className="k">{t.exp} <b style={{ color: "var(--ink)" }}>{fdate(exp)}</b></span>
            <div className="meter" aria-hidden="true"><i style={{ width: Math.min(100, Math.round(days() / 365 * 100)) + "%" }} /></div>
            <span className="k">{days()} {t.left}</span>
            {rnp ? <span className="chip wa">{t.pendingPay}</span> : <button className={"btn" + (sub === "expiring" ? "" : " o")} onClick={() => setPage("activate")}>{t.renew}</button>}
          </>
        ) : sub === "pending" ? (
          <span className="k">{t.pendingPayD}</span>
        ) : (
          <><span className="k">{t.price}</span><button className="btn" onClick={() => setPage("activate")}>{t.activate}</button></>
        )}
      </div>
    );
  }

  function PayCard() {
    const w = wallet;
    const available = w?.available ?? 0;
    const min = w?.min ?? 2000;
    const canWithdraw = available >= min;
    return (
      <div className="card">
        <h2 style={{ fontSize: 17 }}>{lang === "ar" ? "المحفظة" : "Portefeuille"}</h2>
        <span className="k">{t.e1}</span>
        <span className="v">{available} <small style={{ fontSize: 14, color: "var(--mut)" }}>{cur}</small></span>
        {w ? (
          <span className="k" style={{ fontSize: 13 }}>
            {lang === "ar" ? "إجمالي المبيعات" : "Ventes totales"}: {w.gross} {cur}
            {w.rate > 0 ? ` · ${lang === "ar" ? "عمولة" : "commission"} ${w.rate}%` : ""}
            {w.pending > 0 ? ` · ${lang === "ar" ? "قيد الانتظار" : "en attente"} ${w.pending} ${cur}` : ""}
          </span>
        ) : null}

        <form className="col" style={{ marginTop: 12, gap: 8 }} onSubmit={async (e) => {
          e.preventDefault();
          if (saving) return;
          const f = new FormData(e.currentTarget);
          const amount = Number(f.get("amount"));
          const method = String(f.get("method") || "");
          const accountInfo = String(f.get("account") || "").trim();
          if (!accountInfo) { flash(lang === "ar" ? "أدخل رقم حسابك لاستلام المال." : "Entrez votre numéro de compte."); return; }
          if (!Number.isFinite(amount) || amount < min) { flash(lang === "ar" ? `الحد الأدنى للسحب ${min} ${cur}.` : `Minimum de retrait : ${min} ${cur}.`); return; }
          setSaving(true);
          try {
            const res = await fetch("/api/payouts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount, method, accountInfo }) });
            const d = await res.json().catch(() => null);
            if (res.ok) { flash(lang === "ar" ? "تم إرسال طلب السحب — بانتظار تحويل الإدارة." : "Demande de retrait envoyée — en attente du virement."); loadWallet(); }
            else { flash(d?.message || (lang === "ar" ? "تعذّر طلب السحب." : "Échec de la demande.")); }
          } finally { setSaving(false); }
        }}>
          <label style={{ fontSize: 13 }}>{lang === "ar" ? "المبلغ" : "Montant"}
            <input name="amount" type="number" min={min} inputMode="numeric" defaultValue={canWithdraw ? available : ""} placeholder={String(min)} />
          </label>
          <label style={{ fontSize: 13 }}>{lang === "ar" ? "طريقة الاستلام" : "Moyen de réception"}
            <select name="method" defaultValue={SUBMETHODS[store.m]?.v || "RIP"}>{SUBMETHODS.map((m) => <option key={m.v} value={m.v}>{lang === "ar" ? m.ar : m.fr}</option>)}</select>
          </label>
          <label style={{ fontSize: 13 }}>{lang === "ar" ? "رقم الحساب (RIP/BaridiMob)" : "Numéro de compte (RIP/BaridiMob)"}
            <input name="account" inputMode="numeric" dir="ltr" defaultValue={store.acct} />
          </label>
          <button className="btn" type="submit" disabled={saving || !canWithdraw}>{lang === "ar" ? "طلب سحب" : "Demander un retrait"}</button>
          {!canWithdraw ? <small style={{ color: "var(--mut)" }}>{lang === "ar" ? `تحتاج ${min} ${cur} على الأقل للسحب.` : `Il faut au moins ${min} ${cur} pour retirer.`}</small> : null}
        </form>
      </div>
    );
  }

  function VerifyCard() {
    const v = verif;
    if (v.verified) {
      return (
        <div className="card" style={{ borderColor: "#1d9bf0", background: "color-mix(in srgb,#1d9bf0 7%,var(--card))" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ fontSize: 17, margin: 0 }}>{lang === "ar" ? "متجرك موثّق" : "Boutique vérifiée"}</h2>
            <VerifiedBadge />
          </div>
          <p className="k" style={{ fontSize: 13, margin: "6px 0 0" }}>{lang === "ar" ? "تظهر شارة «بائع موثّق» وآراء العملاء على منتجاتك لكل المشترين والزوّار." : "Le badge « vendeur vérifié » et les avis clients sont affichés aux acheteurs."}</p>
        </div>
      );
    }
    const pending = v.status === "PENDING";
    const rejected = v.status === "REJECTED";
    const benefits = lang === "ar"
      ? ["شارة «بائع موثّق» كبيرة أمام كل مشترٍ", "ظهور آراء العملاء على منتجاتك (تبقى مخفيّة قبل التوثيق)", "ثقة أكبر لدى المشترين ⇐ مبيعات أكثر"]
      : ["Un badge « vendeur vérifié » bien visible", "Vos avis clients affichés (masqués tant que non vérifié)", "Plus de confiance ⇒ plus de ventes"];
    return (
      <div className="card" style={{ borderColor: "var(--pk)", borderWidth: 2, background: "var(--tint)" }}>
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 18, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>{I("shield")}{lang === "ar" ? "وثّق متجرك" : "Vérifiez votre boutique"}</h2>
          <span className={"chip " + (pending ? "wa" : rejected ? "er" : "mu")}>{pending ? (lang === "ar" ? "قيد المراجعة" : "En cours") : rejected ? (lang === "ar" ? "مرفوض — أعد الإرسال" : "Refusé — renvoyez") : (lang === "ar" ? "غير موثّق" : "Non vérifié")}</span>
        </div>
        <p style={{ fontSize: 14, margin: "8px 0 4px", fontWeight: 700 }}>{lang === "ar" ? "لماذا التوثيق مهمّ؟" : "Pourquoi se vérifier ?"}</p>
        <ul style={{ margin: 0, paddingInlineStart: 18, display: "grid", gap: 5 }}>
          {benefits.map((b, i) => <li key={i} style={{ fontSize: 13.5 }}>{b}</li>)}
        </ul>
        {pending ? (
          <p className="k" style={{ fontSize: 13, marginTop: 10 }}>{lang === "ar" ? "وثيقتك قيد المراجعة من الإدارة — ستصلك إشعار عند الموافقة." : "Votre document est en cours de vérification — vous serez notifié."}</p>
        ) : (
          <>
            <p className="k" style={{ fontSize: 13, margin: "10px 0 6px" }}>{lang === "ar" ? "ارفع صورة واضحة من بطاقة هويتك لمراجعة الإدارة:" : "Téléversez une pièce d'identité claire pour validation :"}</p>
            <form className="row" style={{ gap: 8, flexWrap: "wrap" }} onSubmit={async (e) => {
              e.preventDefault();
              if (saving) return;
              const el = (e.currentTarget.elements.namedItem("doc") as HTMLInputElement | null);
              const file = el?.files?.[0];
              if (!file) { flash(lang === "ar" ? "اختر ملف الوثيقة." : "Choisissez un fichier."); return; }
              if (file.size > MAX_UPLOAD) { flash(lang === "ar" ? "الملف أكبر من 4.5م." : "Fichier > 4,5 Mo."); return; }
              setSaving(true);
              try {
                const up = new FormData(); up.append("file", file); up.append("kind", "verification");
                const ur = await fetch("/api/upload", { method: "POST", body: up });
                const ud = await ur.json().catch(() => null);
                if (!ur.ok || !ud?.path) { flash(ud?.message || "Erreur"); return; }
                const res = await fetch("/api/seller/verification", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ docPath: ud.path }) });
                if (res.ok) { setVerif({ verified: false, status: "PENDING" }); flash(lang === "ar" ? "أُرسلت الوثيقة للمراجعة." : "Document envoyé pour vérification."); }
                else { flash("Erreur"); }
              } finally { setSaving(false); }
            }}>
              <input name="doc" type="file" accept="image/*,application/pdf" />
              <button className="btn" type="submit" disabled={saving}>{lang === "ar" ? "إرسال للتوثيق" : "Envoyer pour vérification"}</button>
            </form>
          </>
        )}
      </div>
    );
  }

  const payoutStatusLabel = (s: string) =>
    s === "PAID" ? (lang === "ar" ? "مدفوع" : "Payé") : (lang === "ar" ? "قيد الانتظار" : "En attente");

  function Paywall() {
    return (
      <div className="card" style={{ alignItems: "flex-start", padding: 28 }}>
        <span className="chip">{I("lock")}{t.sub}</span>
        <h1 style={{ fontSize: 22 }}>{t.lockTitle}</h1>
        <p className="k" style={{ margin: 0, maxWidth: 620 }}>{t.lockDesc}</p>
        {sub === "pending"
          ? <><b>{t.pendingPay}</b><span className="k">{t.pendingPayD}</span></>
          : <button className="btn" onClick={() => setPage("activate")}>{t.bannerAct}</button>}
      </div>
    );
  }

  function Banner() {
    if (!subLoaded) return null;
    if (sub === "active") return null;
    if (sub === "expiring")
      return <div className="card bar"><div><b>{t.subStatus.expiring}</b><div className="k">{t.remind.replace("{d}", String(days()))}</div></div>{rnp ? <span className="chip wa">{t.pendingPay}</span> : <button className="btn" onClick={() => setPage("activate")}>{t.renew}</button>}</div>;
    const p = sub === "pending";
    return <div className="card bar"><div><b>{p ? t.pendingPay : t.bannerAct}</b><div className="k">{p ? t.pendingPayD : t.bannerActD}</div></div>{p ? null : <button className="btn" onClick={() => setPage("activate")}>{t.bannerAct}</button>}</div>;
  }

  function Head({ title, sub: s, btn }: { title: string; sub?: string; btn?: React.ReactNode }) {
    return <div className="dtop"><div><h1 style={{ fontSize: 24 }}>{title}</h1>{s ? <p className="k" style={{ marginTop: 4 }}>{s}</p> : null}</div>{btn}</div>;
  }

  const addBtn = <button className="btn" onClick={() => openAdd()}>{I("box")}{t.addProduct}</button>;

  function content() {
    if (page === "activate") return <Activate />;
    if (LOCK.includes(page) && !subLoaded) return <SkeletonList rows={5} />;
    if (LOCK.includes(page) && !live) return <Paywall />;
    switch (page) {
      case "overview":
        return (<>
          <Head title={t.hi + (me ? ", " + (me.fullName || me.email.split("@")[0]) : "")} sub={me?.email || t.hs} btn={live ? addBtn : undefined} />
          {live && !verif.verified ? <VerifyCard /> : null}
          <section className="g4">
            <StatCard k={t.s1} v={String(ov?.revenue ?? 0)} u={cur} />
            <StatCard k={t.s2} v={String(ov?.sales ?? 0)} />
            <StatCard k={lang === "ar" ? "المنتجات" : "Produits"} v={String(ov?.products ?? 0)} />
            <StatCard k={lang === "ar" ? "العملاء" : "Clients"} v={String(ov?.customers ?? 0)} />
          </section>
          <section className="two">
            <div className="card"><div className="row"><h2 style={{ fontSize: 17 }}>{t.salesOverview}</h2><span className="k">{t.l30}</span></div><div className="chart">{t.noSale}</div></div>
            <SubCard />
          </section>
          <section className="two">
            <div className="card"><div className="row"><h2 style={{ fontSize: 17 }}>{t.recent}</h2></div>
              {sorders.length > 0 ? (
                <table className="tbl"><tbody>{sorders.slice(0, 5).map((o) => (
                  <tr key={o.id}><td>{o.productTitle}</td><td className="n">{money(o.amount)}</td><td><span className={"chip " + (o.status === "PAID" ? "ok" : o.status === "REFUNDED" ? "er" : "wa")}>{o.status}</span></td></tr>
                ))}</tbody></table>
              ) : <Empty h={t.noOrders} p={t.noOrdersT} />}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}><PayCard /></div>
          </section>
        </>);
      case "products":
        if (adding)
          return (<>
            <Head title={t.nav[1]} />
            <form className="card dform" onInput={(e) => { computeComplete(e.currentTarget); saveDraft(e.currentTarget); }} onSubmit={async (e) => {
              e.preventDefault();
              if (saving) return;
              const formEl = e.currentTarget;
              const f = new FormData(formEl);
              const title = String(f.get("n") || "").trim();
              const categoryKey = String(f.get("c") || "");
              const price = Number(f.get("p"));
              const description = String(f.get("d") || "");

              // Images du produit (au moins une, 8 au plus) → bucket public.
              const imgEl = formEl.elements.namedItem("images") as HTMLInputElement | null;
              const imgFiles = imgEl?.files ? Array.from(imgEl.files).slice(0, 8) : [];
              if (imgFiles.length === 0) { flash(lang === "ar" ? "أضف صورة واحدة على الأقل للمنتج." : "Ajoutez au moins une image du produit."); return; }
              if (imgFiles.some((f) => f.size > MAX_UPLOAD)) { flash(lang === "ar" ? "كل صورة يجب أن تكون أقل من 4.5 ميغابايت." : "Chaque image doit faire moins de 4,5 Mo."); return; }

              setSaving(true);
              try {
                const images: string[] = [];
                for (const img of imgFiles) {
                  const up = new FormData();
                  up.append("file", img);
                  up.append("kind", "media");
                  const ur = await fetch("/api/upload", { method: "POST", body: up });
                  const ud = await ur.json().catch(() => null);
                  if (ur.ok && ud?.url) images.push(ud.url);
                  else { flash(ud?.message || ud?.error || (lang === "ar" ? "فشل رفع صورة" : "Échec du téléversement d'une image")); return; }
                }

                // Vidéo de présentation (optionnelle) → bucket public.
                let videoUrl = "";
                const vidEl = formEl.elements.namedItem("video") as HTMLInputElement | null;
                const vid = vidEl?.files?.[0];
                if (vid) {
                  if (vid.size > MAX_UPLOAD) { flash(lang === "ar" ? "الفيديو كبير جداً (أقل من 4.5م) — أو ضع رابطاً خارجياً." : "Vidéo trop lourde (< 4,5 Mo) — ou utilisez un lien externe."); return; }
                  const up = new FormData();
                  up.append("file", vid);
                  up.append("kind", "media");
                  const ur = await fetch("/api/upload", { method: "POST", body: up });
                  const ud = await ur.json().catch(() => null);
                  if (ur.ok && ud?.url) videoUrl = ud.url;
                  else { flash(ud?.message || ud?.error || (lang === "ar" ? "فشل رفع الفيديو (قد يكون كبيراً جداً)" : "Échec du téléversement de la vidéo (trop volumineuse ?)")); return; }
                }

                // Fichier/lien livrable (après paiement) → bucket privé.
                let fileUrl = "";
                if (fileMode === "link") {
                  fileUrl = String(f.get("link") || "").trim();
                } else {
                  const fileEl = formEl.elements.namedItem("file") as HTMLInputElement | null;
                  const file = fileEl?.files?.[0];
                  if (file) {
                    if (file.size > MAX_UPLOAD) { flash(lang === "ar" ? "الملف أكبر من 4.5م. للملفات الكبيرة (دورات…) استخدم «رابط خارجي»." : "Fichier > 4,5 Mo. Pour les gros produits (cours…), utilisez « Lien externe »."); return; }
                    const up = new FormData();
                    up.append("file", file);
                    const ures = await fetch("/api/upload", { method: "POST", body: up });
                    const ud = await ures.json().catch(() => null);
                    if (ures.ok && ud?.path) fileUrl = ud.path;
                    else { flash(ud?.message || ud?.error || (lang === "ar" ? "فشل رفع الملف" : "Échec du téléversement")); return; }
                  }
                }

                // Champs « pro » (confiance & découverte)
                const fileFormat = String(f.get("ff") || "").trim();
                const fileSize = String(f.get("fsz") || "").trim();
                const license = String(f.get("lic") || "").trim();
                const sampleUrl = String(f.get("sample") || "").trim();
                const tags = String(f.get("tags") || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10);
                const faq = String(f.get("faq") || "").split("\n").map((line) => { const i = line.indexOf("|"); return i < 0 ? { q: "", a: "" } : { q: line.slice(0, i).trim(), a: line.slice(i + 1).trim() }; }).filter((x) => x.q && x.a).slice(0, 12);
                // Paliers / licences : « nom | prix | licence » par ligne.
                const tiers = String(f.get("tiers_txt") || "").split("\n").map((line) => { const p = line.split("|").map((s) => s.trim()); return { name: p[0] || "", price: Number(p[1] || 0), license: p[2] || "" }; }).filter((x) => x.name && Number.isFinite(x.price) && x.price >= 0).slice(0, 6);

                const res = await fetch("/api/products", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ title, categoryKey, price, description, fileUrl, images, videoUrl, fileFormat, fileSize, license, sampleUrl, tags, faq, tiers, pwywMin: String(f.get("pwyw") || "").trim() === "" ? null : Number(f.get("pwyw")), keys: String(f.get("keys") || "") }),
                });
                const d = await res.json().catch(() => null);
                if (res.ok && d?.product) {
                  const p = d.product;
                  setProds((x) => [toDProd(p), ...x]);
                  setAdding(false);
                  clearDraft();
                  flash(t.pOk);
                } else {
                  flash(d?.message || (d?.error ? String(d.error).slice(0, 90) : "Erreur"));
                }
              } finally {
                setSaving(false);
              }
            }}>
              <div className="full warn-note">
                {lang === "ar"
                  ? "⚠️ يُمنع نشر منتج بلا صور حقيقيّة تصف المنتج — الصور إلزاميّة. المنتجات بلا صور لا تُنشَر وتُضعف ثقة المشتري."
                  : "⚠️ Interdit de publier un produit sans images réelles le décrivant — les images sont obligatoires."}
              </div>
              <label className="full">{t.pName}<input name="n" required maxLength={120} defaultValue={draft?.n ?? ""} /></label>
              <label>{t.pCat}<select name="c" defaultValue={draft?.c || CATS[0]?.key} onChange={(e) => setNewCat(e.target.value)}>{CATS.map((c) => <option key={c.key} value={c.key}>{lang === "ar" ? c.ar : c.fr}</option>)}</select></label>
              <label>{t.pPrice}<input name="p" type="number" min="0" required inputMode="numeric" defaultValue={draft?.p ?? ""} /></label>
              <div className="full"><label style={{ marginBottom: 6 }}>{t.pDesc}</label><MarkdownField name="d" lang={lang === "ar" ? "ar" : "fr"} defaultValue={draft?.d ?? ""} placeholder={lang === "ar" ? "اشرح منتجك… استعمل أزرار التنسيق للعناوين والقوائم." : "Décrivez votre produit… utilisez la barre d'outils pour mettre en forme."} /></div>
              <div className="full">
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "صور المنتج (يُنصح بـ 5 صور، حتى 8)" : "Images du produit (5 recommandées, jusqu'à 8)"}</label>
                <div className="imgspec-note">
                  <span className="imgspec-ratio" style={{ aspectRatio: (IMG_SPEC[newCat] ?? IMG_DEFAULT).ratio }} aria-hidden />
                  <span>📐 {lang === "ar" ? "الأبعاد الموصى بها لهذه الفئة: " : "Dimensions recommandées : "}<b>{lang === "ar" ? (IMG_SPEC[newCat] ?? IMG_DEFAULT).ar : (IMG_SPEC[newCat] ?? IMG_DEFAULT).fr}</b>. {lang === "ar" ? "استعمل نفس الأبعاد لكلّ صور المنتج ليبدو العرض أنيقًا ومنظّمًا." : "Gardez les mêmes dimensions pour toutes les images, pour un rendu homogène."}</span>
                </div>
                <div className="drop imgdrop">
                  <div className="imgdrop-h">
                    <svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 16l5-5 4 4 3-3 6 6" strokeLinecap="round" strokeLinejoin="round" /><circle cx="9" cy="9" r="1.6" /></svg>
                    <b>{lang === "ar" ? "أضف صورًا حقيقية وواضحة" : "Ajoutez des images réelles et nettes"}</b>
                  </div>
                  <input name="images" type="file" accept="image/*" multiple required />
                  <small style={{ color: "var(--mut)", display: "block", marginTop: 8 }}>{lang === "ar" ? "المنتجات بصور حقيقية تبيع أكثر وتبني ثقة المشتري. الصورة الأولى تظهر كصورة المنتج في الكتالوج." : "Les produits avec de vraies images se vendent mieux et rassurent l'acheteur. La 1ʳᵉ image sert de vignette au catalogue."}</small>
                </div>
              </div>
              <div className="full">
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "فيديو تعريفي (اختياري)" : "Vidéo de présentation (optionnelle)"}</label>
                <input name="video" type="file" accept="video/*" />
                <small style={{ color: "var(--mut)", display: "block", marginTop: 6 }}>{lang === "ar" ? "يُفضَّل فيديو قصير وخفيف." : "Préférez une vidéo courte et légère."}</small>
              </div>
              <div className="full">
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "طريقة تسليم المنتج (بعد تأكيد الدفع)" : "Mode de livraison du produit (après paiement)"}</label>
                <div className="pills" style={{ marginBottom: 10 }}>
                  <button type="button" aria-pressed={fileMode === "file"} onClick={() => setFileMode("file")}>{lang === "ar" ? "رفع ملف" : "Téléverser un fichier"}</button>
                  <button type="button" aria-pressed={fileMode === "link"} onClick={() => setFileMode("link")}>{lang === "ar" ? "رابط خارجي" : "Lien externe"}</button>
                </div>
                {fileMode === "file"
                  ? <input name="file" type="file" />
                  : <input name="link" type="url" placeholder={lang === "ar" ? "https://drive.google.com/…" : "https://drive.google.com/…"} dir="ltr" />}
                <small style={{ color: "var(--mut)", display: "block", marginTop: 6 }}>
                  {fileMode === "file"
                    ? (lang === "ar" ? "الملف (حتى 4.5 ميغابايت) يُخزَّن بأمان ويُسلَّم بعد تأكيد الدفع. للمنتجات الكبيرة (دورات، فيديوهات، حزم ضخمة) اختر «رابط خارجي» (Google Drive، موقعك…)." : "Fichier (jusqu'à 4,5 Mo) stocké en privé, remis après paiement. Pour les gros produits (cours, vidéos, archives), choisissez « Lien externe » (Google Drive, votre site…).")
                    : (lang === "ar" ? "ضع رابط التحميل (Google Drive/موقعك). يُسلَّم للمشتري فقط بعد تأكيد الدفع. مناسب للملفات الكبيرة والدورات." : "Mettez le lien de téléchargement (Google Drive/votre site). Remis à l'acheteur après paiement. Idéal pour les gros fichiers et les cours.")}
                </small>
              </div>
              <div className="full" style={{ borderTop: "1px solid var(--bd)", paddingTop: 14, marginTop: 4 }}>
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "تفاصيل احترافيّة (تعزّز الثقة والاكتشاف)" : "Détails pro (confiance & découverte)"}</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <label>{lang === "ar" ? "صيغة الملفّ" : "Format"}<input name="ff" placeholder="PDF, ZIP, PSD…" defaultValue={draft?.ff ?? ""} /></label>
                  <label>{lang === "ar" ? "الحجم" : "Taille"}<input name="fsz" placeholder={lang === "ar" ? "مثال: 12 ميغابايت" : "ex. 12 Mo"} defaultValue={draft?.fsz ?? ""} /></label>
                </div>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "الترخيص / الاستخدام" : "Licence / usage"}
                  <select name="lic" defaultValue={draft?.lic ?? ""}>
                    <option value="">{lang === "ar" ? "— بدون تحديد —" : "— non précisé —"}</option>
                    <option value={lang === "ar" ? "استخدام شخصيّ فقط" : "Usage personnel uniquement"}>{lang === "ar" ? "استخدام شخصيّ فقط" : "Usage personnel"}</option>
                    <option value={lang === "ar" ? "استخدام تجاريّ مسموح" : "Usage commercial autorisé"}>{lang === "ar" ? "استخدام تجاريّ مسموح" : "Usage commercial"}</option>
                    <option value={lang === "ar" ? "ترخيص موسّع" : "Licence étendue"}>{lang === "ar" ? "ترخيص موسّع" : "Licence étendue"}</option>
                  </select>
                </label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "رابط معاينة/عيّنة مجّانيّة (اختياريّ)" : "Lien d'aperçu/échantillon gratuit (option)"}<input name="sample" type="url" dir="ltr" placeholder="https://…" defaultValue={draft?.sample ?? ""} /></label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "وسوم (كلمات مفتاحيّة، مفصولة بفواصل)" : "Tags (mots-clés, séparés par des virgules)"}<input name="tags" placeholder={lang === "ar" ? "تصميم, قالب, انستغرام" : "design, template, instagram"} defaultValue={draft?.tags ?? ""} /></label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "أسئلة شائعة (سطر لكلّ سؤال: السؤال | الجواب)" : "FAQ (une ligne : question | réponse)"}<textarea name="faq" rows={3} defaultValue={draft?.faq ?? ""} placeholder={lang === "ar" ? "هل يعمل على ويندوز؟ | نعم، على كلّ الأنظمة." : "Compatible Windows ? | Oui."} /></label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "مستويات/تراخيص (اختياريّ — سطر لكلّ مستوى: الاسم | السعر | الترخيص)" : "Paliers / licences (option — une ligne : nom | prix | licence)"}
                  <textarea name="tiers_txt" rows={3} dir="auto" defaultValue={draft?.tiers_txt ?? ""} placeholder={lang === "ar" ? "رخصة شخصيّة | 500 | استخدام شخصيّ\nرخصة تجاريّة | 1500 | استخدام تجاريّ" : "Licence perso | 500 | usage personnel\nLicence pro | 1500 | usage commercial"} />
                </label>
                <small style={{ color: "var(--mut)", display: "block", marginTop: 4 }}>{lang === "ar" ? "إن أضفت مستويات، يختار المشتري منها والسعر يتبع المستوى. اتركه فارغًا لسعر واحد." : "Avec des paliers, l'acheteur choisit et le prix suit le palier. Laissez vide pour un prix unique."}</small>
                <label style={{ marginTop: 12, display: "block" }}>{lang === "ar" ? "ادفع ما تشاء (اختياريّ — أدنى مبلغ بالدينار)" : "Payez ce que vous voulez (option — montant minimum en DA)"}<input name="pwyw" type="number" min={0} step={50} dir="ltr" defaultValue={draft?.pwyw ?? ""} placeholder={lang === "ar" ? "مثال: 300" : "ex. 300"} /></label>
                <small style={{ color: "var(--mut)", display: "block", marginTop: 4 }}>{lang === "ar" ? "يترك المشتري يختار مبلغه (لا يقلّ عن الحدّ الأدنى). يُتجاهَل إن وُجدت مستويات." : "Laisse l'acheteur choisir son montant (≥ minimum). Ignoré s'il y a des paliers."}</small>
                <label style={{ marginTop: 12, display: "block" }}>{lang === "ar" ? "مفاتيح/سيريال (اختياريّ — مفتاح لكلّ سطر، يُسلَّم تلقائيًّا عند كلّ بيع)" : "Clés / série (option — une par ligne, livrée auto à chaque vente)"}
                  <textarea name="keys" rows={3} dir="ltr" defaultValue={draft?.keys ?? ""} placeholder={"XXXX-XXXX-XXXX-0001\nXXXX-XXXX-XXXX-0002"} />
                </label>
                <small style={{ color: "var(--mut)", display: "block", marginTop: 4 }}>{lang === "ar" ? "لكلّ عملية بيع يُمنَح المشتري مفتاحًا فريدًا من المخزون. يظهر في مكتبته بعد تأكيد الدفع." : "Chaque vente attribue une clé unique du stock, affichée dans la bibliothèque après paiement."}</small>
              </div>
              <div className="full complete">
                <div className="complete-bar"><i style={{ width: `${newPct}%` }} /></div>
                <div className="complete-tx">{lang === "ar" ? `اكتمال الإعلان: ${newPct}% — كلّما اكتمل، باع أكثر وبنى الثقة.` : `Annonce complète à ${newPct}% — plus c'est complet, mieux ça vend.`}</div>
              </div>
              <div className="full row" style={{ justifyContent: "flex-start" }}><button className="btn" type="submit" disabled={saving}>{saving ? (lang === "ar" ? "جارٍ الرفع…" : "Téléversement…") : t.submit}</button><button className="btn o" type="button" onClick={() => setAdding(false)} disabled={saving}>{t.cancel}</button></div>
            </form>
          </>);
        return (<>
          <Head title={t.nav[1]} btn={addBtn} />
          {hasDraft && !editProd ? (
            <div className="draft-note">
              <div className="draft-note-tx">
                <b>{lang === "ar" ? "📝 لديك منتج غير مكتمل" : "📝 Produit non terminé"}</b>
                <span>{lang === "ar" ? "حفظنا ما كتبته. أكمل نشره الآن (ستحتاج لإعادة إرفاق الصور/الملفّات)." : "Votre saisie est sauvegardée. Terminez la publication (il faudra réattacher les images/fichiers)."}</span>
              </div>
              <div className="draft-note-actions">
                <button className="btn s" type="button" onClick={() => openAdd()}>{lang === "ar" ? "أكمل" : "Reprendre"}</button>
                <button className="btn o s" type="button" onClick={() => clearDraft()}>{lang === "ar" ? "حذف" : "Supprimer"}</button>
              </div>
            </div>
          ) : null}
          {editProd ? (
            <form className="card dform" key={editProd.id} onSubmit={async (e) => {
              e.preventDefault();
              if (saving) return;
              const formEl = e.currentTarget;
              const f = new FormData(formEl);
              const title = String(f.get("n") || "").trim();
              const categoryKey = String(f.get("c") || "");
              const price = Number(f.get("p"));
              const description = String(f.get("d") || "");
              const patch: Record<string, any> = { title, categoryKey, price, description };
              // Détails pro (prix des paliers/licence inclus) : préremplis puis renvoyés pour ne rien perdre.
              patch.license = String(f.get("lic") || "").trim();
              patch.sampleUrl = String(f.get("sample") || "").trim();
              patch.fileFormat = String(f.get("ff") || "").trim();
              patch.fileSize = String(f.get("fsz") || "").trim();
              patch.tags = String(f.get("tags") || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10);
              patch.faq = String(f.get("faq") || "").split("\n").map((line) => { const i = line.indexOf("|"); return i < 0 ? { q: "", a: "" } : { q: line.slice(0, i).trim(), a: line.slice(i + 1).trim() }; }).filter((x) => x.q && x.a).slice(0, 12);
              patch.tiers = String(f.get("tiers_txt") || "").split("\n").map((line) => { const parts = line.split("|").map((s) => s.trim()); return { name: parts[0] || "", price: Number(parts[1] || 0), license: parts[2] || "" }; }).filter((x) => x.name && Number.isFinite(x.price) && x.price >= 0).slice(0, 6);
              { const pw = String(f.get("pwyw") || "").trim(); patch.pwywMin = pw === "" ? null : Number(pw); }
              setSaving(true);
              try {
                // Nouvelles images (optionnel) → remplacent les anciennes.
                const imgEl = formEl.elements.namedItem("images") as HTMLInputElement | null;
                const imgFiles = imgEl?.files ? Array.from(imgEl.files).slice(0, 8) : [];
                if (imgFiles.length) {
                  if (imgFiles.some((x) => x.size > MAX_UPLOAD)) { flash(lang === "ar" ? "كل صورة أقل من 4.5م." : "Chaque image < 4,5 Mo."); return; }
                  const images: string[] = [];
                  for (const img of imgFiles) {
                    const up = new FormData(); up.append("file", img); up.append("kind", "media");
                    const ur = await fetch("/api/upload", { method: "POST", body: up });
                    const ud = await ur.json().catch(() => null);
                    if (ur.ok && ud?.url) images.push(ud.url);
                    else { flash(ud?.message || (lang === "ar" ? "فشل رفع صورة" : "Échec image")); return; }
                  }
                  patch.images = images;
                }
                // Livraison (optionnel) : remplacer par fichier ou lien.
                if (editFileMode === "link") {
                  const link = String(f.get("link") || "").trim();
                  if (link) patch.fileUrl = link;
                } else if (editFileMode === "file") {
                  const fileEl = formEl.elements.namedItem("file") as HTMLInputElement | null;
                  const file = fileEl?.files?.[0];
                  if (file) {
                    if (file.size > MAX_UPLOAD) { flash(lang === "ar" ? "الملف أكبر من 4.5م — استخدم رابطاً." : "Fichier > 4,5 Mo — utilisez un lien."); return; }
                    const up = new FormData(); up.append("file", file);
                    const ur = await fetch("/api/upload", { method: "POST", body: up });
                    const ud = await ur.json().catch(() => null);
                    if (ur.ok && ud?.path) patch.fileUrl = ud.path;
                    else { flash(ud?.message || (lang === "ar" ? "فشل رفع الملف" : "Échec fichier")); return; }
                  }
                }
                const res = await fetch(`/api/products/${editProd!.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
                if (res.ok) {
                  setProds((x) => x.map((q) => (q.id === editProd!.id ? { ...q, title, price, catIndex: catIndexOf(categoryKey), description, license: patch.license || null, sampleUrl: patch.sampleUrl || null, fileFormat: patch.fileFormat || null, fileSize: patch.fileSize || null, tags: patch.tags, faq: patch.faq, tiers: patch.tiers, pwywMin: patch.pwywMin } : q)));
                  setEditProd(null); setEditFileMode("keep"); flash(t.saved); loadOverview();
                } else { const d = await res.json().catch(() => null); flash(d?.message || "Erreur"); }
              } finally { setSaving(false); }
            }}>
              <h2 className="full" style={{ fontSize: 17, margin: 0 }}>{lang === "ar" ? "تعديل المنتج" : "Modifier le produit"}</h2>
              <label className="full">{t.pName}<input name="n" required maxLength={120} defaultValue={editProd.title} /></label>
              <label>{t.pCat}<select name="c" defaultValue={CATS[editProd.catIndex]?.key}>{CATS.map((c) => <option key={c.key} value={c.key}>{lang === "ar" ? c.ar : c.fr}</option>)}</select></label>
              <label>{t.pPrice}<input name="p" type="number" min="0" required inputMode="numeric" defaultValue={editProd.price} /></label>
              <div className="full"><label style={{ marginBottom: 6 }}>{t.pDesc}</label><MarkdownField name="d" lang={lang === "ar" ? "ar" : "fr"} defaultValue={editProd.description ?? ""} /></div>
              <div className="full">
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "استبدال الصور (اختياري)" : "Remplacer les images (optionnel)"}</label>
                <input name="images" type="file" accept="image/*" multiple />
                <small style={{ color: "var(--mut)", display: "block", marginTop: 6 }}>{lang === "ar" ? "اتركه فارغاً للإبقاء على الصور الحالية." : "Laissez vide pour garder les images actuelles."}</small>
              </div>
              <div className="full">
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "تغيير التسليم (اختياري)" : "Changer la livraison (optionnel)"}</label>
                <div className="pills" style={{ marginBottom: 10 }}>
                  <button type="button" aria-pressed={editFileMode === "keep"} onClick={() => setEditFileMode("keep")}>{lang === "ar" ? "إبقاء الحالي" : "Garder l'actuel"}</button>
                  <button type="button" aria-pressed={editFileMode === "file"} onClick={() => setEditFileMode("file")}>{lang === "ar" ? "رفع ملف" : "Fichier"}</button>
                  <button type="button" aria-pressed={editFileMode === "link"} onClick={() => setEditFileMode("link")}>{lang === "ar" ? "رابط خارجي" : "Lien externe"}</button>
                </div>
                {editFileMode === "file" ? <input name="file" type="file" /> : null}
                {editFileMode === "link" ? <input name="link" type="url" dir="ltr" placeholder="https://drive.google.com/…" /> : null}
              </div>
              <div className="full" style={{ borderTop: "1px solid var(--bd)", paddingTop: 14, marginTop: 4 }}>
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "تفاصيل احترافيّة (تعزّز الثقة والاكتشاف)" : "Détails pro (confiance & découverte)"}</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <label>{lang === "ar" ? "صيغة الملفّ" : "Format"}<input name="ff" placeholder="PDF, ZIP, PSD…" defaultValue={editProd.fileFormat ?? ""} /></label>
                  <label>{lang === "ar" ? "الحجم" : "Taille"}<input name="fsz" placeholder={lang === "ar" ? "مثال: 12 ميغابايت" : "ex. 12 Mo"} defaultValue={editProd.fileSize ?? ""} /></label>
                </div>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "الترخيص / الاستخدام" : "Licence / usage"}<input name="lic" defaultValue={editProd.license ?? ""} placeholder={lang === "ar" ? "مثال: استخدام شخصيّ فقط" : "ex. Usage personnel"} /></label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "رابط معاينة/عيّنة مجّانيّة (اختياريّ)" : "Lien d'aperçu/échantillon gratuit (option)"}<input name="sample" type="url" dir="ltr" placeholder="https://…" defaultValue={editProd.sampleUrl ?? ""} /></label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "وسوم (كلمات مفتاحيّة، مفصولة بفواصل)" : "Tags (séparés par des virgules)"}<input name="tags" defaultValue={editProd.tags.join(", ")} placeholder={lang === "ar" ? "تصميم, قالب, انستغرام" : "design, template"} /></label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "أسئلة شائعة (سطر لكلّ سؤال: السؤال | الجواب)" : "FAQ (une ligne : question | réponse)"}<textarea name="faq" rows={3} defaultValue={editProd.faq.map((x) => `${x.q} | ${x.a}`).join("\n")} /></label>
                <label style={{ marginTop: 10, display: "block" }}>{lang === "ar" ? "مستويات/تراخيص (سطر لكلّ مستوى: الاسم | السعر | الترخيص)" : "Paliers / licences (une ligne : nom | prix | licence)"}
                  <textarea name="tiers_txt" rows={3} dir="auto" defaultValue={editProd.tiers.map((x) => `${x.name} | ${x.price}${x.license ? " | " + x.license : ""}`).join("\n")} placeholder={lang === "ar" ? "رخصة شخصيّة | 500 | استخدام شخصيّ" : "Licence perso | 500 | usage personnel"} />
                </label>
                <small style={{ color: "var(--mut)", display: "block", marginTop: 4 }}>{lang === "ar" ? "⚠️ إن أضفت مستويات، السعر يتبع المستوى (لا سعر المنتج). تأكّد من وضع سعر صحيح لكلّ مستوى. اتركه فارغًا لسعر واحد." : "⚠️ Avec des paliers, le prix suit le palier (pas le prix du produit). Mettez un prix correct par palier. Laissez vide pour un prix unique."}</small>
                <label style={{ marginTop: 12, display: "block" }}>{lang === "ar" ? "ادفع ما تشاء (اختياريّ — أدنى مبلغ بالدينار)" : "Payez ce que vous voulez (option — minimum en DA)"}<input name="pwyw" type="number" min={0} step={50} dir="ltr" defaultValue={editProd.pwywMin ?? ""} placeholder={lang === "ar" ? "مثال: 300" : "ex. 300"} /></label>
              </div>
              <div className="full row" style={{ justifyContent: "flex-start" }}><button className="btn" type="submit" disabled={saving}>{saving ? (lang === "ar" ? "جارٍ الحفظ…" : "…") : t.save}</button><button className="btn o" type="button" onClick={() => { setEditProd(null); setEditFileMode("keep"); }} disabled={saving}>{t.cancel}</button></div>
            </form>
          ) : null}
          <div className="card">
            {prods.length ? (
              <div className="tw"><table><thead><tr>{t.colP.map((c) => <th key={c}>{c}</th>)}<th></th></tr></thead><tbody>
                {prods.map((p) => <tr key={p.id}><td>{p.title}</td><td>{CATS[p.catIndex] ? (lang === "ar" ? CATS[p.catIndex].ar : CATS[p.catIndex].fr) : "—"}</td><td className="n">{money(p.price)}</td><td><span className={"chip " + (p.status === "APPROVED" ? "ok" : p.status === "REJECTED" ? "er" : "wa")}>{p.status === "APPROVED" ? (lang === "ar" ? "منشور" : "Publié") : p.status === "REJECTED" ? (lang === "ar" ? "مرفوض" : "Refusé") : t.pending}</span></td>
                  <td className="n" style={{ whiteSpace: "nowrap" }}>
                    <button className="btn o s" onClick={() => { setEditProd(p); setAdding(false); }}>{lang === "ar" ? "تعديل" : "Modifier"}</button>{" "}
                    <button className="btn s" style={{ background: "var(--er,#d33)", color: "#fff" }} onClick={() => delProduct(p)}>{lang === "ar" ? "حذف" : "Supprimer"}</button>
                  </td></tr>)}
              </tbody></table></div>
            ) : <Empty h={t.noProd} p={t.noProdT} />}
          </div>
        </>);
      case "orders": return <><Head title={t.nav[2]} /><div className="card">
        {sorders.length > 0 ? (
          <div className="tw"><table>
            <thead><tr><th>{lang === "ar" ? "المنتج" : "Produit"}</th><th>{lang === "ar" ? "المشتري" : "Acheteur"}</th><th>{lang === "ar" ? "المبلغ" : "Montant"}</th><th>{lang === "ar" ? "الطريقة" : "Moyen"}</th><th>{lang === "ar" ? "الحالة" : "Statut"}</th><th>{lang === "ar" ? "التاريخ" : "Date"}</th></tr></thead>
            <tbody>{sorders.map((o) => (
              <tr key={o.id}><td>{o.productTitle}</td><td dir="ltr">{o.buyerEmail || o.buyerName}</td><td className="n">{money(o.amount)}</td><td>{o.method}</td><td><span className={"chip " + (o.status === "PAID" ? "ok" : o.status === "REFUNDED" ? "er" : "wa")}>{o.status}</span></td><td dir="ltr">{new Date(o.createdAt).toLocaleDateString()}</td></tr>
            ))}</tbody>
          </table></div>
        ) : <Empty h={t.noOrders} p={t.noOrdersT} />}
      </div></>;
      case "customers": return <><Head title={t.nav[3]} /><div className="card">
        {customers.length > 0 ? (
          <div className="tw"><table>
            <thead><tr><th>{lang === "ar" ? "العميل" : "Client"}</th><th>{lang === "ar" ? "الطلبات" : "Commandes"}</th><th>{lang === "ar" ? "إجمالي الإنفاق" : "Total dépensé"}</th></tr></thead>
            <tbody>{customers.map((c, i) => (
              <tr key={i}><td dir="ltr">{c.email || c.name}</td><td className="n">{c.orders}</td><td className="n">{money(c.spent)}</td></tr>
            ))}</tbody>
          </table></div>
        ) : <Empty h={t.noCustomers} p={t.noCustomersT} />}
      </div></>;
      case "earnings":
        return <><Head title={t.nav[4]} /><section className="g4"><StatCard k={t.e1} v={String(wallet?.available ?? 0)} u={cur} /><StatCard k={t.e2} v={String(wallet?.pending ?? 0)} u={cur} /><StatCard k={t.e3} v={String(wallet?.withdrawn ?? 0)} u={cur} /></section><section className="two"><div className="card"><h2 style={{ fontSize: 17 }}>{t.wHist}</h2>{wallet && wallet.payouts.length > 0 ? (<table className="tbl"><thead><tr><th>{lang === "ar" ? "المبلغ" : "Montant"}</th><th>{lang === "ar" ? "الطريقة" : "Moyen"}</th><th>{lang === "ar" ? "الحالة" : "Statut"}</th><th>{lang === "ar" ? "المرجع" : "Référence"}</th></tr></thead><tbody>{wallet.payouts.map((p) => (<tr key={p.id}><td className="n">{p.amount} {cur}</td><td>{p.method}</td><td><span className={"chip" + (p.status === "PAID" ? " ok" : " wa")}>{payoutStatusLabel(p.status)}</span></td><td dir="ltr">{p.reference || "—"}</td></tr>))}</tbody></table>) : <Empty h={t.noWithdraw} p={t.eMin} />}</div><PayCard /></section></>;
      case "analytics": {
        const s = analytics?.series ?? [];
        const maxR = Math.max(1, ...s.map((d) => d.revenue));
        return <><Head title={t.nav[5]} />
          <section className="g4">
            <StatCard k={lang === "ar" ? "إيراد 30 يوماً" : "Revenu 30 j"} v={String(analytics?.revenue30 ?? 0)} u={cur} />
            <StatCard k={lang === "ar" ? "مبيعات 30 يوماً" : "Ventes 30 j"} v={String(analytics?.sales30 ?? 0)} />
          </section>
          <div className="card">
            <h2 style={{ fontSize: 17 }}>{lang === "ar" ? "الإيراد اليومي (آخر 30 يوماً)" : "Revenu quotidien (30 derniers jours)"}</h2>
            {analytics && analytics.revenue30 > 0 ? (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 160, marginTop: 12 }}>
                {s.map((d) => (
                  <div key={d.date} title={`${d.date} · ${d.revenue} ${cur}`}
                    style={{ flex: 1, background: d.revenue ? "var(--pk,#fb5e12)" : "var(--bd)", height: `${Math.max(2, (d.revenue / maxR) * 100)}%`, borderRadius: "3px 3px 0 0", minWidth: 4 }} />
                ))}
              </div>
            ) : <Empty h={lang === "ar" ? "لا مبيعات بعد في آخر 30 يوماً" : "Aucune vente sur les 30 derniers jours"} p={t.aNone} />}
          </div>
        </>;
      }
      case "reviews": return <><Head title={t.nav[6]} />
        <section className="g4"><StatCard k={t.rAvg} v={sreviews.count ? String(sreviews.average) : "—"} /><StatCard k={lang === "ar" ? "عدد التقييمات" : "Nombre d'avis"} v={String(sreviews.count)} /></section>
        <div className="card">
          {sreviews.reviews.length > 0 ? (
            <div className="col" style={{ gap: 16 }}>{sreviews.reviews.map((rv) => (
              <div key={rv.id} className="col" style={{ gap: 6, borderBottom: "1px solid var(--bd)", paddingBottom: 12 }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b style={{ fontSize: 14 }}>{rv.productTitle}</b>
                  <span style={{ color: "#f5a623" }}>{"★".repeat(rv.rating)}<span style={{ color: "var(--bd)" }}>{"★".repeat(5 - rv.rating)}</span></span>
                </div>
                <span className="k" style={{ fontSize: 13 }}>{rv.buyerName}</span>
                {rv.comment ? <p style={{ margin: 0 }}>{rv.comment}</p> : null}
                {rv.sellerReply ? (
                  <p className="k" style={{ margin: "2px 0 0", paddingInlineStart: 12, borderInlineStart: "2px solid var(--bd)" }}><b>{lang === "ar" ? "ردّك: " : "Votre réponse : "}</b>{rv.sellerReply}</p>
                ) : (
                  <form className="row" style={{ gap: 8, marginTop: 4 }} onSubmit={async (e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    const reply = String(f.get("reply") || "").trim();
                    if (!reply) return;
                    const res = await fetch("/api/seller/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reviewId: rv.id, reply }) });
                    if (res.ok) { flash(lang === "ar" ? "تم نشر ردّك." : "Réponse publiée."); loadSellerReviews(); }
                    else { flash("Erreur"); }
                  }}>
                    <input name="reply" placeholder={lang === "ar" ? "ردّ على هذا التقييم…" : "Répondre à cet avis…"} style={{ flex: 1 }} />
                    <button className="btn s" type="submit">{lang === "ar" ? "ردّ" : "Répondre"}</button>
                  </form>
                )}
              </div>
            ))}</div>
          ) : <Empty h={t.noRev} p={t.noRevT} />}
        </div>
        <SellerStoreReviews onToast={flash} /></>;
      case "coupons": return <><Head title={t.nav[9]} /><SellerCoupons /></>;
      case "questions": return <><Head title={t.nav[8]} />
        <div className="card">
          {squestions.length > 0 ? (
            <div className="col" style={{ gap: 16 }}>{squestions.map((q) => (
              <div key={q.id} className="col" style={{ gap: 6, borderBottom: "1px solid var(--bd)", paddingBottom: 12 }}>
                <b style={{ fontSize: 14 }}>{q.productTitle}</b>
                <p style={{ margin: 0 }}>{q.question}</p>
                {q.answer ? (
                  <p className="k" style={{ margin: "2px 0 0", paddingInlineStart: 12, borderInlineStart: "2px solid var(--pri)" }}><b>{lang === "ar" ? "ردّك: " : "Votre réponse : "}</b>{q.answer}</p>
                ) : (
                  <form className="row" style={{ gap: 8, marginTop: 4 }} onSubmit={async (e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    const answer = String(f.get("answer") || "").trim();
                    if (!answer) return;
                    const res = await fetch("/api/seller/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: q.id, answer }) });
                    if (res.ok) { flash(lang === "ar" ? "تم نشر ردّك." : "Réponse publiée."); loadSellerQuestions(); }
                    else { flash("Erreur"); }
                  }}>
                    <input name="answer" placeholder={lang === "ar" ? "أجب عن هذا السؤال… (ممنوع أرقام/روابط)" : "Répondre… (pas de numéros/liens)"} style={{ flex: 1 }} />
                    <button className="btn s" type="submit">{lang === "ar" ? "ردّ" : "Répondre"}</button>
                  </form>
                )}
              </div>
            ))}</div>
          ) : <Empty h={lang === "ar" ? "لا توجد أسئلة" : "Aucune question"} p={lang === "ar" ? "ستظهر هنا أسئلة المشترين عن منتجاتك." : "Les questions des acheteurs apparaîtront ici."} />}
        </div></>;
      case "store":
        return (<>
          <Head title={t.nav[7]} btn={<Link className="btn o" href="/shop">{I("store")}{t.shopView}</Link>} />
          <div className="two">
            <form key={store.name + "|" + store.user} className="card dform" onSubmit={async (e) => {
              e.preventDefault();
              if (saving) return;
              const formEl = e.currentTarget;
              const f = new FormData(formEl);
              const name = String(f.get("name") || "").trim();
              const description = String(f.get("desc") || "");
              setSaving(true);
              try {
                // Logo + bannière (optionnels) → bucket public. On n'envoie le champ que s'il change.
                const body: Record<string, any> = { name, description };
                const logoEl = formEl.elements.namedItem("logo") as HTMLInputElement | null;
                const bannerEl = formEl.elements.namedItem("banner") as HTMLInputElement | null;
                for (const [el, key] of [[logoEl, "logoUrl"], [bannerEl, "bannerUrl"]] as const) {
                  const file = el?.files?.[0];
                  if (file) {
                    const up = new FormData();
                    up.append("file", file);
                    up.append("kind", "media");
                    const ur = await fetch("/api/upload", { method: "POST", body: up });
                    const ud = await ur.json().catch(() => null);
                    if (ur.ok && ud?.url) body[key] = ud.url;
                    else { flash(ud?.message || ud?.error || (lang === "ar" ? "فشل رفع الصورة" : "Échec du téléversement")); return; }
                  }
                }
                const res = await fetch("/api/store", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
                const d = await res.json().catch(() => null);
                if (res.ok && d?.store) { setStore((s) => ({ ...s, name: d.store.name, user: d.store.slug, desc: d.store.description || "", logo: d.store.logo_url || "", banner: d.store.banner_url || "" })); flash(t.saved); }
                else { flash(d?.message || d?.error || "Erreur"); }
              } finally {
                setSaving(false);
              }
            }}>
              <label className="full">{t.sName}<input name="name" required maxLength={60} defaultValue={store.name} /></label>
              <label className="full">{t.sUser}
                <span className="sfx" dir="ltr"><span>dizy.store/boutique/</span><input name="user" readOnly dir="ltr" value={store.user || "—"} /></span>
                {store.user ? (
                  <span className="row" style={{ justifyContent: "flex-start", gap: 8, marginTop: 8 }}>
                    <Link className="btn o s" href={`/boutique/${store.user}`} target="_blank">{lang === "ar" ? "عرض المتجر" : "Voir la boutique"}</Link>
                    <button className="btn s" type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${location.origin}/boutique/${store.user}`); } catch {} setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? (lang === "ar" ? "تم النسخ ✓" : "Copié ✓") : (lang === "ar" ? "انسخ الرابط" : "Copier le lien")}</button>
                  </span>
                ) : <small>{lang === "ar" ? "يُنشأ الرابط بعد حفظ اسم المتجر." : "Le lien est créé après l'enregistrement du nom."}</small>}
              </label>
              <label className="full">{t.sDesc}<textarea name="desc" defaultValue={store.desc} style={{ minHeight: 90 }} /></label>
              <div className="full">
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "شعار المتجر (Logo)" : "Logo de la boutique"}</label>
                {store.logo ? <img src={store.logo} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover", border: "1px solid var(--bd)", marginBottom: 8, display: "block" }} /> : null}
                <input name="logo" type="file" accept="image/*" />
              </div>
              <div className="full">
                <label style={{ marginBottom: 8 }}>{lang === "ar" ? "بانر المتجر (Banner)" : "Bannière de la boutique"}</label>
                {store.banner ? <img src={store.banner} alt="" style={{ width: "100%", maxHeight: 120, borderRadius: 12, objectFit: "cover", border: "1px solid var(--bd)", marginBottom: 8, display: "block" }} /> : null}
                <input name="banner" type="file" accept="image/*" />
              </div>
              <p className="note full" style={{ margin: 0 }}>{lang === "ar"
                ? "ملاحظة: يدفع المشترون إلى حساب Dizy الرسمي، ثم تستلم أرباحك بطلب سحب من تبويب «المحفظة» حيث تُدخل رقم حسابك وقتها."
                : "Note : les acheteurs paient le compte officiel Dizy ; vous récupérez vos gains via une demande de retrait (onglet « Portefeuille »), où vous saisissez votre compte à ce moment-là."}</p>
              <div className="full"><button className="btn" type="submit" disabled={saving}>{saving ? (lang === "ar" ? "جارٍ الحفظ…" : "Enregistrement…") : t.save}</button></div>
            </form>
            <div className="col" style={{ gap: 16 }}>
              <SubCard />
              <VerifyCard />
            </div>
          </div>
        </>);
      default: return null;
    }
  }

  function Activate() {
    const info = (
      <div className="card"><span className="chip">{t.price}</span>
        <ul style={{ margin: 0, paddingInlineStart: 20, display: "grid", gap: 6 }}>{t.benefits.map((b, i) => <li key={i}>{b}</li>)}</ul>
        <span className="k">{t.free}</span>
      </div>
    );
    const storeReady = Boolean(store.logo) && Boolean(store.desc.trim());
    const acc = payAcc?.accounts?.[subMethod];
    const payPanel = storeReady ? (
      <div className="card" style={{ gap: 10, background: "var(--bg)" }}>
        <div className="row"><b>{t.payTitle}</b><span className="chip">4000 {cur}</span></div>
        <span className="k">{t.payHint}</span>
        {!payAcc ? (
          <span className="k">…</span>
        ) : acc ? (
          <div className="payto">
            <span className="payto-h">{lang === "ar" ? "حوّل مبلغ الاشتراك إلى حساب Dizy الرسمي:" : "Versez l'abonnement sur le compte officiel Dizy :"}</span>
            <div className="payto-row">
              <code dir="ltr">{acc.number}</code>
              <button type="button" className="btn o s" onClick={async () => { try { await navigator.clipboard.writeText(acc.number); setSubCopied(true); setTimeout(() => setSubCopied(false), 1800); } catch {} }}>
                {subCopied ? (lang === "ar" ? "نُسخ ✓" : "Copié ✓") : (lang === "ar" ? "نسخ" : "Copier")}
              </button>
            </div>
            <span className="payto-warn">{lang === "ar" ? "حوّل المبلغ بالضبط إلى هذا الرقم فقط، ثم أرفق الوصل." : "Versez le montant exact à ce numéro uniquement, puis joignez le reçu."}</span>
            {payAcc.note ? <span className="payto-note">{payAcc.note}</span> : null}
          </div>
        ) : (
          <p className="err" style={{ margin: 0 }}>{lang === "ar" ? "طريقة الدفع هذه غير متاحة حاليًا — اختر أخرى." : "Cette méthode n'est pas disponible — choisissez-en une autre."}</p>
        )}
        <span className="note">{t.payNote}</span>
      </div>
    ) : (
      <div className="card gatecard" style={{ gap: 12 }}>
        <b>{lang === "ar" ? "أكمل متجرك ليظهر حساب الدفع" : "Complétez votre boutique pour voir le compte de paiement"}</b>
        <span className="note">{lang === "ar"
          ? "نشارك حساب الدفع فقط مع البائعين الذين جهّزوا متجرهم — حمايةً للمنصّة من الطلبات غير الحقيقية. أكمل متجرك ليظهر الحساب فورًا."
          : "Nous partageons le compte de paiement uniquement avec les vendeurs qui ont préparé leur boutique — pour protéger la plateforme des demandes non sérieuses. Complétez votre boutique pour l'afficher aussitôt."}</span>
        <ul className="gatechk">
          <li className={store.logo ? "ok" : "no"}>{store.logo ? "✓" : "✗"} {lang === "ar" ? "شعار المتجر" : "Logo de la boutique"}</li>
          <li className={store.desc.trim() ? "ok" : "no"}>{store.desc.trim() ? "✓" : "✗"} {lang === "ar" ? "وصف المتجر" : "Description de la boutique"}</li>
        </ul>
        <button className="btn" type="button" onClick={() => setPage("store")} style={{ alignSelf: "flex-start" }}>{lang === "ar" ? "أكمل متجري" : "Compléter ma boutique"}</button>
      </div>
    );
    const ren = live;
    if (sub === "pending")
      return <><Head title={t.activate} />
        <div className="two">{info}<div className="card"><b>{t.pendingPay}</b><span className="k">{t.pendingPayD}</span>
          <span className="chip wa">{lang === "ar" ? "في انتظار تأكيد الإدارة" : "En attente de confirmation de l'administration"}</span>
        </div></div></>;
    return <><Head title={ren ? t.renewTitle : t.activate} sub={ren ? t.exp + " " + fdate(exp) : undefined} />
      <div className="two">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>{info}{payPanel}</div>
        {storeReady ? (
        <form className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }} onSubmit={async (e) => {
          e.preventDefault();
          const formEl = e.currentTarget;
          const f = new FormData(formEl);
          const method = String(f.get("method") || "");
          const reference = String(f.get("r") || "").trim();
          let receiptPath: string | null = null;
          const file = (formEl.elements.namedItem("receipt") as HTMLInputElement | null)?.files?.[0];
          if (file) {
            const up = new FormData();
            up.append("file", file); up.append("kind", "receipt");
            const ur = await fetch("/api/upload", { method: "POST", body: up });
            const ud = await ur.json().catch(() => null);
            if (ur.ok && ud?.path) receiptPath = ud.path;
            else { flash(ud?.message || ud?.error || (lang === "ar" ? "فشل رفع الوصل" : "Échec du reçu")); return; }
          }
          const res = await fetch("/api/subscription", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ method, reference, receiptPath }),
          });
          const d = await res.json().catch(() => null);
          if (res.ok) { setSub("pending"); flash(t.sentReceipt); setPage("overview"); }
          else { flash(d?.message || d?.error || "Erreur"); }
        }}>
          <label>{lang === "ar" ? "طريقة الدفع" : "Méthode de paiement"}
            <select name="method" required value={subMethod} onChange={(e) => setSubMethod(e.target.value)}>
              {SUBMETHODS.map((m) => <option key={m.v} value={m.v}>{lang === "ar" ? m.ar : m.fr}</option>)}
            </select>
          </label>
          <label>{t.ref}<input name="r" required /></label>
          <label>{t.receipt}<input name="receipt" type="file" accept="image/*,application/pdf" /></label>
          <button className="btn" type="submit">{t.payBtn}</button>
        </form>
        ) : null}
      </div></>;
  }

  return (
    <div className="app">
      <aside className="sb">
        <Link className="brand" href="/" style={{ padding: "0 6px" }}><Logo /><span><b>Dizy<em>.</em></b></span></Link>
        {me ? (
          <div className="sb-me" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px", border: "1px solid var(--bd)", borderRadius: 12 }}>
            <span style={{ width: 34, height: 34, flex: "none", borderRadius: "50%", background: "var(--tint)", color: "var(--pk)", display: "grid", placeItems: "center", fontWeight: 700 }}>{(me.fullName || me.email)[0]?.toUpperCase()}</span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <b style={{ fontSize: 13, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{me.fullName || me.email.split("@")[0]}</b>
              <span className="k" dir="ltr" style={{ fontSize: 11, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{me.email}</span>
            </span>
          </div>
        ) : null}
        <nav>
          {PAGES.map((p, i) => (
            <button key={p} aria-current={page === p ? "page" : undefined} onClick={() => { setPage(p); if (p !== "products") setAdding(false); }}>
              {I(ICN[i])}{t.nav[i]}{LOCK.includes(p) && subLoaded && !live ? <span className="lk2">{I("lock")}</span> : null}
            </button>
          ))}
        </nav>
        <div className="sub-side">
          <div className="row"><b>{t.sub}</b>{subChip()}</div>
          {!subLoaded ? <span className="k">…</span> : live ? <span className="k">{t.exp} {fdate(exp)}</span> : <button className="btn s" onClick={() => setPage("activate")}>{sub === "pending" ? t.pendingPay : t.activate}</button>}
        </div>
      </aside>
      <div style={{ minWidth: 0 }}>
        <div className="dhead">
          <div className="tools">
            {me ? (
              <span style={{ display: "flex", alignItems: "center", gap: 8, marginInlineEnd: 4 }}>
                <span style={{ width: 30, height: 30, flex: "none", borderRadius: "50%", background: "var(--tint)", color: "var(--pk)", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13 }}>{(me.fullName || me.email)[0]?.toUpperCase()}</span>
                <b style={{ fontSize: 13 }}>{me.fullName || me.email.split("@")[0]}</b>
              </span>
            ) : null}
            <NotifBell />
            <div className="seg" role="group" aria-label="Langue / اللغة">
              <button aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>FR</button>
              <button aria-pressed={lang === "ar"} onClick={() => setLang("ar")}>AR</button>
            </div>
            <button className="btn o s" onClick={logout}>{t.logout}</button>
          </div>
        </div>
        <main className="dmain">{page === "activate" ? null : <Banner />}{content()}</main>
      </div>
      {toast ? <div id="toast" className="on">{toast}</div> : null}
    </div>
  );
}
