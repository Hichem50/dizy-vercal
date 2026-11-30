"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { Logo } from "@/components/Logo";
import { IC } from "@/lib/icons";

const A = {
  fr: {
    title: "Administration", sub: "Validation des boutiques, produits et paiements.",
    tabs: ["Boutiques", "Produits", "Paiements", "Retraits", "Commandes", "Utilisateurs", "Réglages"],
    pendingPayouts: "Demandes de retrait", cAccount: "Compte", payNow: "Marquer payé", refPrompt: "Référence du virement (facultatif) :",
    pouDone: "Retrait marqué comme payé.", pouPaid: "Payé", pouReq: "En attente", noPayouts: "Aucune demande de retrait.",
    cOwner: "Propriétaire", cStatus: "Statut", approveStore: "Approuver", suspendStore: "Suspendre", noStores: "Aucune boutique.",
    storeApproved: "Boutique approuvée.", storeSuspended: "Boutique suspendue.",
    pendingStores: "Boutiques en attente", pendingProducts: "Produits en attente", pendingPay: "Paiements à confirmer",
    none: "Rien en attente pour le moment.", settings: "Comptes de réception et prix",
    priceLbl: "Prix de l'abonnement annuel (DZD)", save: "Enregistrer", saved: "Réglages enregistrés.",
    accounts: "Comptes de réception (RIP / CCP / RedotPay)", site: "Voir le site",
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
  },
  ar: {
    title: "لوحة الإدارة", sub: "مراجعة المتاجر والمنتجات والمدفوعات.",
    tabs: ["المتاجر", "المنتجات", "المدفوعات", "السحوبات", "الطلبات", "المستخدمون", "الإعدادات"],
    pendingPayouts: "طلبات السحب", cAccount: "الحساب", payNow: "تحديد كمدفوع", refPrompt: "مرجع التحويل (اختياري):",
    pouDone: "تم تحديد السحب كمدفوع.", pouPaid: "مدفوع", pouReq: "قيد الانتظار", noPayouts: "لا توجد طلبات سحب.",
    cOwner: "المالك", cStatus: "الحالة", approveStore: "موافقة", suspendStore: "تعليق", noStores: "لا توجد متاجر.",
    storeApproved: "تمت الموافقة على المتجر.", storeSuspended: "تم تعليق المتجر.",
    pendingStores: "متاجر قيد المراجعة", pendingProducts: "منتجات قيد المراجعة", pendingPay: "مدفوعات للتأكيد",
    none: "لا شيء قيد الانتظار حاليًا.", settings: "حسابات الاستلام والسعر",
    priceLbl: "سعر الاشتراك السنوي (د.ج)", save: "حفظ", saved: "تم حفظ الإعدادات.",
    accounts: "حسابات الاستلام (RIP / CCP / RedotPay)", site: "عرض الموقع",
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
  },
};

type P = { id: string; title: string; price: number; storeName: string | null };
type Pay = { id: string; method: string; reference: string; amount: number; storeName: string | null };
type Ord = { id: string; title: string | null; buyerEmail: string | null; method: string; reference: string; amount: number; receiptUrl: string | null };
type Usr = { id: string; email: string; fullName: string | null; role: string; createdAt: string };
type Pou = { id: string; amount: number; method: string; accountInfo: string; status: string; reference: string | null; storeName: string | null };
type Str = { id: string; name: string; slug: string; status: string; ownerEmail: string };

export default function Admin() {
  const { lang, setLang, money } = useLang();
  const t = A[lang];
  const [authed, setAuthed] = useState<null | boolean>(null);
  const [configured, setConfigured] = useState(true);
  const [pwd, setPwd] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState(0);
  const [toast, setToast] = useState("");
  const [pend, setPend] = useState<P[]>([]);
  const [listStatus, setListStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [pays, setPays] = useState<Pay[]>([]);
  const [payStatus, setPayStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [ords, setOrds] = useState<Ord[]>([]);
  const [ordStatus, setOrdStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [usrs, setUsrs] = useState<Usr[]>([]);
  const [usrStatus, setUsrStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [pous, setPous] = useState<Pou[]>([]);
  const [pouStatus, setPouStatus] = useState<"idle" | "loading" | "ok">("idle");
  const [strs, setStrs] = useState<Str[]>([]);
  const [strStatus, setStrStatus] = useState<"idle" | "loading" | "ok">("idle");
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2400); };
  const I = (k: string) => <svg className="i" viewBox="0 0 24 24"><path d={IC[k]} /></svg>;

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d) => { setAuthed(Boolean(d.admin)); setConfigured(Boolean(d.configured)); })
      .catch(() => setAuthed(false));
  }, []);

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
        setOrdStatus("ok");
      })
      .catch(() => setOrdStatus("ok"));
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

  useEffect(() => { if (authed && tab === 0) loadStores(); }, [authed, tab, loadStores]);
  useEffect(() => { if (authed && tab === 1) load(); }, [authed, tab, load]);
  useEffect(() => { if (authed && tab === 2) loadPayments(); }, [authed, tab, loadPayments]);
  useEffect(() => { if (authed && tab === 3) loadPayouts(); }, [authed, tab, loadPayouts]);
  useEffect(() => { if (authed && tab === 4) loadOrders(); }, [authed, tab, loadOrders]);
  useEffect(() => { if (authed && tab === 5) loadUsers(); }, [authed, tab, loadUsers]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pwd }),
    });
    if (res.ok) { setAuthed(true); setPwd(""); }
    else if (res.status === 500) { setConfigured(false); }
    else if (res.status === 429) { setLoginErr(t.tooMany); }
    else { setLoginErr(t.badPass); }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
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

  async function markStore(id: string, action: "approve" | "suspend") {
    const res = await fetch("/api/admin/stores", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action }) });
    if (res.ok) { setStrs((x) => x.map((s) => (s.id === id ? { ...s, status: action === "approve" ? "ACTIVE" : "SUSPENDED" } : s))); flash(action === "approve" ? t.storeApproved : t.storeSuspended); }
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
        <h1 style={{ fontSize: 22 }}>{t.loginTitle}</h1>
        <p className="k" style={{ marginTop: 4 }}>{t.loginSub}</p>
        {!configured ? (
          <p className="err" style={{ marginTop: 16 }}>{t.notConfigured}</p>
        ) : (
          <form className="col" onSubmit={login}>
            {loginErr ? <p className="err">{loginErr}</p> : null}
            <label>{t.pass}<input type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} required autoFocus /></label>
            <button className="btn" type="submit" disabled={authed === null}>{t.enter}</button>
          </form>
        )}
      </div>
    );
  }

  const empty = (h: string) => <div className="card"><div className="empty">{I("check")}<b>{h}</b><span>{t.none}</span></div></div>;

  function ProductsTab() {
    if (listStatus === "loading") return <div className="card"><div className="empty">{I("clock")}<b>{t.loading}</b></div></div>;
    if (pend.length === 0) return empty(t.pendingProducts);
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cProd}</th><th>{t.cStore}</th><th>{t.cPrice}</th><th></th></tr></thead>
          <tbody>
            {pend.map((p) => (
              <tr key={p.id}>
                <td>{p.title}</td>
                <td>{p.storeName ?? "—"}</td>
                <td className="n">{money(p.price)}</td>
                <td className="n">
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="btn s" onClick={() => act(p.id, "approve")}>{t.approve}</button>
                    <button className="btn o s" onClick={() => act(p.id, "reject")}>{t.reject}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    );
  }

  function PaymentsTab() {
    if (payStatus === "loading") return <div className="card"><div className="empty">{I("clock")}<b>{t.loading}</b></div></div>;
    if (pays.length === 0) return empty(t.pendingPay);
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cStore}</th><th>{t.cMethod}</th><th>{t.cRef}</th><th>{t.cAmount}</th><th></th></tr></thead>
          <tbody>
            {pays.map((p) => (
              <tr key={p.id}>
                <td>{p.storeName ?? "—"}</td>
                <td>{p.method}</td>
                <td dir="ltr">{p.reference}</td>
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
    if (ordStatus === "loading") return <div className="card"><div className="empty">{I("clock")}<b>{t.loading}</b></div></div>;
    if (ords.length === 0) return empty(t.pendingOrders);
    return (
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
    );
  }

  function UsersTab() {
    if (usrStatus === "loading") return <div className="card"><div className="empty">{I("clock")}<b>{t.loading}</b></div></div>;
    if (usrs.length === 0) return <div className="card"><div className="empty">{I("user")}<b>{t.usersTitle}</b><span>{t.usersEmpty}</span></div></div>;
    const roleLabel = (r: string) => (r === "SELLER" ? t.roleSeller : r === "ADMIN" ? t.roleAdmin : t.roleBuyer);
    const fmt = (d: string) => { try { return new Date(d).toLocaleDateString(lang === "ar" ? "ar-DZ-u-nu-latn" : "fr-FR", { day: "numeric", month: "short", year: "numeric" }); } catch { return "—"; } };
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cName}</th><th>{t.cEmail}</th><th>{t.cRole}</th><th>{t.cJoined}</th></tr></thead>
          <tbody>
            {usrs.map((u) => (
              <tr key={u.id}>
                <td>{u.fullName || "—"}</td>
                <td dir="ltr">{u.email}</td>
                <td><span className={"chip " + (u.role === "ADMIN" ? "er" : u.role === "SELLER" ? "ok" : "mu")}>{roleLabel(u.role)}</span></td>
                <td className="k">{fmt(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    );
  }

  function PayoutsTab() {
    if (pouStatus === "loading") return <div className="card"><div className="empty">{I("clock")}<b>{t.loading}</b></div></div>;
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
    if (strStatus === "loading") return <div className="card"><div className="empty">{I("clock")}<b>{t.loading}</b></div></div>;
    if (strs.length === 0) return <div className="card"><div className="empty">{I("store")}<b>{t.pendingStores}</b><span>{t.noStores}</span></div></div>;
    const badge = (s: string) => s === "ACTIVE" ? "ok" : s === "SUSPENDED" ? "er" : "wa";
    return (
      <div className="card">
        <div className="tw"><table>
          <thead><tr><th>{t.cStore}</th><th>{t.cOwner}</th><th>{t.cStatus}</th><th></th></tr></thead>
          <tbody>
            {strs.map((s) => (
              <tr key={s.id}>
                <td>{s.name}<br /><span className="k" dir="ltr" style={{ fontSize: 12 }}>/boutique/{s.slug}</span></td>
                <td dir="ltr">{s.ownerEmail}</td>
                <td><span className={"chip " + badge(s.status)}>{s.status}</span></td>
                <td className="n" style={{ whiteSpace: "nowrap" }}>
                  {s.status !== "ACTIVE" ? <button className="btn s" onClick={() => markStore(s.id, "approve")}>{t.approveStore}</button> : null}{" "}
                  {s.status !== "SUSPENDED" ? <button className="btn o s" onClick={() => markStore(s.id, "suspend")}>{t.suspendStore}</button> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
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
        <form className="card col" style={{ maxWidth: 640 }} onSubmit={(e) => { e.preventDefault(); flash(t.saved); }}>
          <h2 style={{ fontSize: 17 }}>{t.settings}</h2>
          <label>{t.priceLbl}<input name="price" type="number" defaultValue={4000} inputMode="numeric" /></label>
          <label>{t.accounts}<textarea name="acc" placeholder="RIP: …&#10;CCP: …&#10;RedotPay: …" style={{ minHeight: 100 }} /></label>
          <button className="btn" type="submit" style={{ justifySelf: "start" }}>{t.save}</button>
        </form>
      )}
      {toast ? <div id="toast" className="on">{toast}</div> : null}
    </div>
  );
}
