"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { Cover } from "@/components/Cover";
import { RichText } from "@/components/RichText";
import { ProductCard, type CardProduct } from "@/components/ProductCard";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { PaymentBadges } from "@/components/PaymentBadges";
import { CATS, PRODUCTS } from "@/lib/data";
import { IC } from "@/lib/icons";

function catIndexOf(key: string | null) {
  const i = CATS.findIndex((c) => c.key === key);
  return i < 0 ? 0 : i;
}

type Faq = { q: string; a: string };
type Tier = { id: string; name: string; price: number; license: string | null };
type View = { id: string; name: string; catIndex: number; price: number; store: string; storeSlug: string | null; images: string[]; videoUrl: string | null; description: string | null; storeVerified: boolean; fileFormat: string | null; fileSize: string | null; license: string | null; tags: string[]; faq: Faq[]; sampleUrl: string | null; salesCount: number; updatedAt: string | null; tiers: Tier[]; pwywMin: number | null };

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { lang, t, money } = useLang();
  const [buying, setBuying] = useState(false);
  const [sending, setSending] = useState(false);
  const [omsg, setOmsg] = useState("");
  const [oerr, setOerr] = useState("");
  const [payAcc, setPayAcc] = useState<{ accounts: Record<string, { number: string }>; note: string } | null>(null);
  const [me, setMe] = useState<{ loggedIn: boolean; storeSlug: string | null } | null>(null); // connexion + boutique du visiteur
  const [method, setMethod] = useState("BARIDIMOB");
  const [copied, setCopied] = useState(false);
  const [tierId, setTierId] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponInfo, setCouponInfo] = useState<{ discount: number; final: number } | null>(null);
  const [couponErr, setCouponErr] = useState("");
  const [pwywAmt, setPwywAmt] = useState(0); // « payez ce que vous voulez » : montant choisi par l'acheteur

  useEffect(() => {
    let on = true;
    fetch("/api/payment-accounts").then((r) => (r.ok ? r.json() : null)).then((d) => { if (on && d && d.accounts) setPayAcc(d); }).catch(() => {});
    // Connexion + boutique du visiteur : pour cacher l'achat au propriétaire et inviter le visiteur à se connecter.
    fetch("/api/store").then((r) => (r.ok ? r.json() : null)).then((d) => { if (!on) return; if (d && d.store) setMe({ loggedIn: true, storeSlug: d.store.slug || null }); else setMe({ loggedIn: false, storeSlug: null }); }).catch(() => { if (on) setMe({ loggedIn: false, storeSlug: null }); });
    return () => { on = false; };
  }, []);

  const mock = PRODUCTS.find((x) => x.id === id);
  const [state, setState] = useState<"loading" | "notfound" | CardProduct | null>(mock ? null : "loading");
  const [media, setMedia] = useState<{ images: string[]; videoUrl: string | null; description: string | null; storeVerified: boolean; storeSlug: string | null; fileFormat: string | null; fileSize: string | null; license: string | null; tags: string[]; faq: Faq[]; sampleUrl: string | null; salesCount: number; updatedAt: string | null; tiers: Tier[]; pwywMin: number | null }>({ images: [], videoUrl: null, description: null, storeVerified: false, storeSlug: null, fileFormat: null, fileSize: null, license: null, tags: [], faq: [], sampleUrl: null, salesCount: 0, updatedAt: null, tiers: [], pwywMin: null });
  const [shot, setShot] = useState(0); // image active dans la galerie
  const [zoom, setZoom] = useState(false); // vue zoom plein écran
  const touchX = useRef(0); // début du geste de balayage (swipe) dans la galerie
  const nextShot = (dir: number) => setShot((s) => { const imgs = view?.images ?? []; const n = imgs.length; return n ? (s + dir + n) % n : 0; });

  type Review = { rating: number; comment: string | null; sellerReply: string | null; buyerName: string; createdAt: string };
  const [revs, setRevs] = useState<{ average: number; count: number; mine: { rating: number; comment: string | null } | null; reviews: Review[] }>({ average: 0, count: 0, mine: null, reviews: [] });
  const [canReview, setCanReview] = useState(false);
  const [revBusy, setRevBusy] = useState(false);
  const [revMsg, setRevMsg] = useState("");

  type Question = { id: string; question: string; answer: string | null; status: string; askerName: string; mine?: boolean; createdAt: string; answeredAt: string | null };
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qText, setQText] = useState("");
  const [qBusy, setQBusy] = useState(false);
  const [qMsg, setQMsg] = useState("");
  const [qOk, setQOk] = useState(false);
  const [showAllQ, setShowAllQ] = useState(false);

  // Temps relatif (« il y a 2 j » / « منذ يومين »).
  const ago = (dateStr: string | null): string => {
    if (!dateStr) return "";
    const ms = Date.now() - new Date(dateStr).getTime();
    if (isNaN(ms)) return "";
    const m = Math.floor(ms / 60000), h = Math.floor(ms / 3600000), d = Math.floor(ms / 86400000), mo = Math.floor(d / 30), y = Math.floor(d / 365);
    const ar = lang === "ar";
    if (y >= 1) return ar ? `منذ ${y} ${y >= 2 ? "سنوات" : "سنة"}` : `il y a ${y} an${y >= 2 ? "s" : ""}`;
    if (mo >= 1) return ar ? `منذ ${mo} ${mo >= 2 ? "أشهر" : "شهر"}` : `il y a ${mo} mois`;
    if (d >= 1) return ar ? `منذ ${d} ${d >= 2 ? "أيام" : "يوم"}` : `il y a ${d} j`;
    if (h >= 1) return ar ? `منذ ${h} ${h >= 2 ? "ساعات" : "ساعة"}` : `il y a ${h} h`;
    if (m >= 1) return ar ? `منذ ${m} ${m >= 2 ? "دقائق" : "دقيقة"}` : `il y a ${m} min`;
    return ar ? "الآن" : "à l'instant";
  };

  const loadReviews = () => fetch(`/api/reviews?productId=${id}`).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setRevs(d); }).catch(() => {});
  const loadQuestions = () => fetch(`/api/products/${id}/questions`).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setQuestions(d.questions ?? []); }).catch(() => {});
  useEffect(() => {
    if (mock) return;
    loadReviews();
    loadQuestions();
    // Peut-il évaluer ? (a acheté ce produit)
    fetch("/api/orders?mine=1").then((r) => (r.ok ? r.json() : null)).then((d) => {
      const bought = (d?.orders ?? []).some((o: any) => o.productId === id && o.status === "PAID");
      setCanReview(bought);
    }).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mock]);

  useEffect(() => {
    if (mock) return;
    let on = true;
    fetch(`/api/products/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!on) return;
        if (d?.product) {
          const p = d.product;
          setState({ id: p.id, title: p.title, price: p.price, catIndex: catIndexOf(p.catKey), storeName: p.storeName });
          setMedia({ images: Array.isArray(p.images) ? p.images : [], videoUrl: p.videoUrl ?? null, description: p.description ?? null, storeVerified: Boolean(p.storeVerified), storeSlug: p.storeSlug ?? null, fileFormat: p.fileFormat ?? null, fileSize: p.fileSize ?? null, license: p.license ?? null, tags: Array.isArray(p.tags) ? p.tags : [], faq: Array.isArray(p.faq) ? p.faq : [], sampleUrl: p.sampleUrl ?? null, salesCount: Number(p.salesCount ?? 0), updatedAt: p.updatedAt ?? null, tiers: Array.isArray(p.tiers) ? p.tiers : [], pwywMin: p.pwywMin ?? null });
          if (p.pwywMin != null) setPwywAmt(Math.max(Number(p.pwywMin), Number(p.price) || Number(p.pwywMin)));
        } else {
          setState("notfound");
        }
      })
      .catch(() => setState("notfound"));
    return () => {
      on = false;
    };
  }, [id, mock]);

  // Vue zoom : flèches + Échap au clavier.
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(false); else if (e.key === "ArrowRight") nextShot(1); else if (e.key === "ArrowLeft") nextShot(-1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom]);

  let view: View | null = null;
  if (mock) {
    view = {
      id: mock.id,
      name: lang === "ar" ? mock.ar : mock.fr,
      catIndex: mock.cat,
      price: mock.price,
      store: lang === "ar" ? "متجر تجريبي" : "Boutique exemple",
      storeSlug: null,
      images: [],
      videoUrl: null,
      description: null,
      storeVerified: false,
      fileFormat: null, fileSize: null, license: null, tags: [], faq: [], sampleUrl: null, salesCount: 0, updatedAt: null, tiers: [], pwywMin: null,
    };
  } else if (state && state !== "loading" && state !== "notfound") {
    view = {
      id: state.id,
      name: state.title,
      catIndex: state.catIndex,
      price: state.price,
      store: state.storeName ?? (lang === "ar" ? "متجر" : "Boutique"),
      storeSlug: media.storeSlug,
      images: media.images,
      videoUrl: media.videoUrl,
      description: media.description,
      storeVerified: media.storeVerified,
      fileFormat: media.fileFormat, fileSize: media.fileSize, license: media.license, tags: media.tags, faq: media.faq, sampleUrl: media.sampleUrl, salesCount: media.salesCount, updatedAt: media.updatedAt, tiers: media.tiers, pwywMin: media.pwywMin,
    };
  }

  if (!mock && state === "loading")
    return (
      <>
        <div className="sk sk-l" style={{ width: 220, height: 13, marginBottom: 16 }} />
        <div className="two">
          <div className="card" style={{ padding: 12 }}>
            <div className="sk" style={{ aspectRatio: "4/3", borderRadius: 12 }} />
            <div className="row" style={{ justifyContent: "flex-start", gap: 8, marginTop: 10 }}>
              {[0, 1, 2, 3].map((i) => <div key={i} className="sk" style={{ width: 60, height: 60, borderRadius: 8 }} />)}
            </div>
          </div>
          <div className="card">
            <div className="sk sk-l" style={{ width: 120, height: 22, borderRadius: 99 }} />
            <div className="sk sk-l" style={{ width: "85%", height: 24, marginTop: 10 }} />
            <div className="sk sk-l" style={{ width: 120, height: 30, marginTop: 10 }} />
            <div className="sk sk-l" style={{ width: "100%", height: 44, borderRadius: 999, marginTop: 14 }} />
            <div className="sk sk-l" style={{ width: "100%", height: 44, borderRadius: 999, marginTop: 8 }} />
          </div>
        </div>
      </>
    );
  if (!view) return <div className="empty"><b>404</b><Link className="btn" href="/catalogue">{t.nav[1]}</Link></div>;

  const related = PRODUCTS.filter((x) => x.id !== view!.id).slice(0, 4);

  const Stars = ({ n, size = 16 }: { n: number; size?: number }) => (
    <span aria-label={`${n}/5`} style={{ color: "#f5a623", fontSize: size, letterSpacing: 1 }}>
      {"★★★★★".slice(0, Math.round(n))}<span style={{ color: "var(--bd)" }}>{"★★★★★".slice(Math.round(n))}</span>
    </span>
  );

  return (
    <>
      <nav className="crumb" aria-label="breadcrumb">
        <Link href="/">{t.home}</Link><span>/</span>
        <Link href="/catalogue">{t.nav[1]}</Link><span>/</span>
        <span>{CATS[view.catIndex] ? (lang === "ar" ? CATS[view.catIndex].ar : CATS[view.catIndex].fr) : ""}</span>
      </nav>
      <div className="two">
        <div className="card gal-card" style={{ padding: 12, gap: 10 }}>
          {view.images.length > 0 ? (
            <>
              <div
                className="gal-main"
                onTouchStart={(e) => { touchX.current = e.changedTouches[0].clientX; }}
                onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 40) nextShot(dx < 0 ? 1 : -1); }}
              >
                <img className="gal-img" src={view.images[Math.min(shot, view.images.length - 1)]} alt={view.name} onClick={() => setZoom(true)} />
                <button type="button" className="gal-zoom" aria-label={lang === "ar" ? "تكبير" : "Zoom"} onClick={() => setZoom(true)}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3M11 8v6M8 11h6" strokeLinecap="round" /></svg>
                </button>
                {view.images.length > 1 ? (
                  <>
                    <button type="button" className="gal-nav gal-prev" aria-label={lang === "ar" ? "السابق" : "Précédent"} onClick={() => nextShot(-1)}>‹</button>
                    <button type="button" className="gal-nav gal-next" aria-label={lang === "ar" ? "التالي" : "Suivant"} onClick={() => nextShot(1)}>›</button>
                    <span className="gal-count">{Math.min(shot, view.images.length - 1) + 1}/{view.images.length}</span>
                    <div className="gal-dots">
                      {view.images.map((_, i) => (
                        <button key={i} type="button" className={"gal-dot" + (i === Math.min(shot, view.images.length - 1) ? " on" : "")} aria-label={`${i + 1}`} onClick={() => setShot(i)} />
                      ))}
                    </div>
                  </>
                ) : null}
              </div>
              {view.images.length > 1 ? (
                <div className="gal-thumbs">
                  {view.images.map((src, i) => (
                    <button key={i} type="button" onClick={() => setShot(i)} aria-pressed={i === shot} className={"gal-thumb" + (i === shot ? " on" : "")}>
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
              ) : null}
              {view.videoUrl ? (
                <video src={view.videoUrl} controls preload="metadata" style={{ width: "100%", borderRadius: 10, border: "1px solid var(--bd)" }} />
              ) : null}
            </>
          ) : (
            <Cover cat={view.catIndex} h={340} />
          )}
        </div>
        <div className="card pbuy">
          {view.storeSlug ? (
            <div className="row" style={{ justifyContent: "flex-start", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <Link className="chip" href={`/boutique/${view.storeSlug}`} style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <svg className="i" viewBox="0 0 24 24" style={{ width: 15, height: 15 }}><path d={IC.store} /></svg>
                {view.store}
              </Link>
              {view.storeVerified ? <VerifiedBadge size="sm" /> : null}
              <Link className="btn o s" href={`/boutique/${view.storeSlug}`}>{lang === "ar" ? "زيارة المتجر" : "Visiter la boutique"}</Link>
            </div>
          ) : (
            <div className="row" style={{ justifyContent: "flex-start", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <span className="chip">{view.store}</span>
              {view.storeVerified ? <VerifiedBadge size="sm" /> : null}
            </div>
          )}
          <h1>{view.name}</h1>
          {view.tiers.length > 0 ? (
            <div className="ptiers">
              {view.tiers.map((tr) => {
                const active = (tierId || view.tiers[0].id) === tr.id;
                return (
                  <button type="button" key={tr.id} className={"ptier" + (active ? " on" : "")} onClick={() => setTierId(tr.id)}>
                    <span className="ptier-n">{tr.name}{tr.license ? <em> · {tr.license}</em> : null}</span>
                    <span className="ptier-p">{money(tr.price)}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
          {view.pwywMin != null && view.tiers.length === 0 ? (
            <div className="pwyw">
              <label>{lang === "ar" ? "ادفع ما تراه مناسبًا" : "Payez ce que vous voulez"}</label>
              <div className="pwyw-in">
                <input type="number" min={view.pwywMin} step={50} value={pwywAmt || ""} dir="ltr"
                  onChange={(e) => setPwywAmt(Math.max(0, Math.round(Number(e.target.value) || 0)))} />
                <span className="cur">DA</span>
              </div>
              <p className={"pwyw-min" + (pwywAmt < (view.pwywMin || 0) ? " low" : "")}>
                {lang === "ar" ? `الحدّ الأدنى ${money(view.pwywMin)}` : `Minimum ${money(view.pwywMin)}`}
              </p>
            </div>
          ) : null}
          <div className="pbuy-price">
            <div className="price-tag"><span className="v">{money(view.tiers.length ? (view.tiers.find((t) => t.id === tierId) || view.tiers[0]).price : (view.pwywMin != null ? Math.max(view.pwywMin, pwywAmt) : view.price))}</span></div>
            <div className="psigs">
              {revs.count > 0 ? (
                <span className="psig psig-rate">★ {revs.average.toFixed(1)} <em>({revs.count})</em></span>
              ) : null}
              <span className="psig psig-inst">
                <svg className="i" viewBox="0 0 24 24"><path d={IC.dl} /></svg>
                {lang === "ar" ? "تحميل فوري" : "Téléchargement immédiat"}
              </span>
              <span className="psig psig-safe">
                <svg className="i" viewBox="0 0 24 24"><path d={IC.shield} /></svg>
                {lang === "ar" ? "دفع آمن عبر المنصّة" : "Paiement sécurisé via la plateforme"}
              </span>
            </div>
          </div>
          {(view.fileFormat || view.fileSize || view.salesCount > 0 || view.updatedAt || view.license) ? (
            <ul className="pfacts">
              {view.fileFormat ? <li><span>{lang === "ar" ? "الصيغة" : "Format"}</span><b>{view.fileFormat}</b></li> : null}
              {view.fileSize ? <li><span>{lang === "ar" ? "الحجم" : "Taille"}</span><b>{view.fileSize}</b></li> : null}
              {view.salesCount > 0 ? <li><span>{lang === "ar" ? "المبيعات" : "Ventes"}</span><b>{view.salesCount}{lang === "ar" ? " مرّة" : ""}</b></li> : null}
              {view.updatedAt ? <li><span>{lang === "ar" ? "آخر تحديث" : "Mis à jour"}</span><b>{new Date(view.updatedAt).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR")}</b></li> : null}
              {view.license ? <li className="full"><span>{lang === "ar" ? "الترخيص / الاستخدام" : "Licence / usage"}</span><b>{view.license}</b></li> : null}
            </ul>
          ) : null}
          {view.sampleUrl ? (
            <a className="btn o s" href={view.sampleUrl} target="_blank" rel="noopener noreferrer" style={{ alignSelf: "flex-start" }}>
              {lang === "ar" ? "👁 معاينة مجّانيّة" : "👁 Aperçu gratuit"}
            </a>
          ) : null}
          {(me?.storeSlug && view.storeSlug && me.storeSlug === view.storeSlug) ? (
            <p className="note" style={{ margin: "4px 0 0", padding: "10px 12px", border: "1px solid var(--bd)", borderRadius: 10, background: "var(--bg)" }}>
              {lang === "ar" ? "هذا منتجك. معلومات الدفع تظهر للمشترين فقط — الدفع عبر Dizy مركزيّ، وتصلك أرباحك في حسابك بعد تأكيد كلّ عمليّة." : "Ceci est votre produit. Les informations de paiement ne s'affichent que pour les acheteurs — le paiement passe par Dizy, et vos gains vous sont versés après confirmation."}
            </p>
          ) : !buying ? (
            <button className="btn" onClick={() => { setBuying(true); setOmsg(""); setOerr(""); }}>
              {lang === "ar" ? "اشترِ الآن" : "Acheter maintenant"}
            </button>
          ) : (
            <form className="col" onSubmit={async (e) => {
              e.preventDefault();
              setOerr(""); setOmsg("");
              const form = e.currentTarget;
              const f = new FormData(form);
              if (payAcc && !payAcc.accounts[method]) {
                setOerr(lang === "ar" ? "طريقة الدفع هذه غير متاحة حاليًا — اختر طريقة أخرى." : "Cette méthode n'est pas disponible — choisissez-en une autre.");
                return;
              }
              const receipt = f.get("receipt");
              if (!(receipt instanceof File) || receipt.size === 0) {
                setOerr(lang === "ar" ? "أرفق وصل الدفع (صورة أو PDF)." : "Veuillez joindre le reçu de paiement (image ou PDF).");
                return;
              }
              setSending(true);
              try {
                // 1) upload the receipt image (private bucket)
                const up = new FormData();
                up.append("file", receipt);
                up.append("kind", "receipt");
                const ur = await fetch("/api/upload", { method: "POST", body: up });
                const ud = await ur.json().catch(() => null);
                if (!ur.ok || !ud?.path) {
                  if (ur.status === 401) { setOerr(lang === "ar" ? "سجّل الدخول أولاً للشراء." : "Connectez-vous pour acheter."); }
                  else { setOerr(ud?.message || ud?.error || (lang === "ar" ? "تعذّر رفع الوصل." : "Échec du téléversement du reçu.")); }
                  return;
                }
                // 2) create the order with the receipt path
                const res = await fetch("/api/orders", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ productId: view!.id, tierId: view!.tiers.length ? (tierId || view!.tiers[0].id) : "", amount: (view!.pwywMin != null && view!.tiers.length === 0) ? pwywAmt : undefined, couponCode: coupon, method: f.get("method"), reference: f.get("ref"), receiptPath: ud.path }),
                });
                const d = await res.json().catch(() => null);
                if (res.ok) { setBuying(false); setOmsg(lang === "ar" ? "تم إرسال طلبك — في انتظار تأكيد الإدارة، ثم يظهر رابط التحميل في مكتبتك." : "Commande envoyée — en attente de confirmation ; le lien de téléchargement apparaîtra dans votre bibliothèque."); }
                else if (res.status === 401) { setOerr(lang === "ar" ? "سجّل الدخول أولاً للشراء." : "Connectez-vous pour acheter."); }
                else if (d?.error === "AMOUNT_TOO_LOW") { setOerr(lang === "ar" ? `المبلغ أقل من الحدّ الأدنى (${money(d?.min ?? 0)}).` : `Montant inférieur au minimum (${money(d?.min ?? 0)}).`); }
                else { setOerr(d?.message || d?.error || "Erreur"); }
              } finally {
                setSending(false);
              }
            }}>
              <label>{lang === "ar" ? "طريقة الدفع" : "Méthode de paiement"}
                <select name="method" required value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option value="BARIDIMOB">BaridiMob</option>
                  <option value="RIP">RIP</option>
                  <option value="REDOTPAY">RedotPay</option>
                </select>
              </label>

              <div className="coupon-row">
                <input placeholder={lang === "ar" ? "رمز خصم (اختياري)" : "Code promo (option)"} value={coupon} dir="ltr"
                  onChange={(e) => { setCoupon(e.target.value); setCouponInfo(null); setCouponErr(""); }} />
                <button type="button" className="btn o s" onClick={async () => {
                  setCouponErr(""); setCouponInfo(null);
                  if (!coupon.trim()) return;
                  const r = await fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: view!.id, code: coupon, tierId: view!.tiers.length ? (tierId || view!.tiers[0].id) : "", amount: (view!.pwywMin != null && view!.tiers.length === 0) ? pwywAmt : undefined }) });
                  const d = await r.json().catch(() => null);
                  if (d?.valid) setCouponInfo({ discount: d.discount, final: d.final });
                  else setCouponErr(lang === "ar" ? "رمز غير صالح أو منتهٍ" : "Code invalide ou expiré");
                }}>{lang === "ar" ? "تطبيق" : "Appliquer"}</button>
              </div>
              {couponInfo ? <p className="ok" style={{ margin: 0 }}>{lang === "ar" ? `خصم ${money(couponInfo.discount)} — تدفع ${money(couponInfo.final)}` : `Réduction ${money(couponInfo.discount)} — vous payez ${money(couponInfo.final)}`}</p> : null}
              {couponErr ? <p className="err" style={{ margin: 0 }}>{couponErr}</p> : null}

              {me && !me.loggedIn ? (
                <p className="note" style={{ margin: 0 }}>{lang === "ar" ? "سجّل الدخول لرؤية تفاصيل الدفع وإتمام الشراء — " : "Connectez-vous pour voir les détails de paiement et finaliser — "}<a href="/login" style={{ color: "var(--pri)", fontWeight: 700, textDecoration: "underline" }}>{lang === "ar" ? "تسجيل الدخول" : "Se connecter"}</a></p>
              ) : payAcc && payAcc.accounts[method] ? (
                <div className="payto">
                  <span className="payto-h">{lang === "ar" ? "حوّل المبلغ إلى حساب Dizy الرسمي:" : "Versez le montant sur le compte officiel Dizy :"}</span>
                  <div className="payto-row">
                    <code dir="ltr">{payAcc.accounts[method].number}</code>
                    <button type="button" className="btn o s" onClick={async () => { try { await navigator.clipboard.writeText(payAcc.accounts[method].number); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} }}>
                      {copied ? (lang === "ar" ? "نُسخ ✓" : "Copié ✓") : (lang === "ar" ? "نسخ" : "Copier")}
                    </button>
                  </div>
                  <span className="payto-warn">{lang === "ar" ? "حوّل المبلغ بالضبط إلى هذا الرقم فقط، ثم أرفق الوصل (صورة أو PDF). لا تحوّل لأي رقم آخر." : "Versez le montant exact à ce numéro uniquement, puis joignez le reçu (image ou PDF). Ne versez à aucun autre numéro."}</span>
                  {payAcc.note ? <span className="payto-note">{payAcc.note}</span> : null}
                </div>
              ) : payAcc ? (
                <p className="err" style={{ margin: 0 }}>{lang === "ar" ? "طريقة الدفع هذه غير متاحة حاليًا — اختر طريقة أخرى." : "Cette méthode n'est pas disponible pour l'instant — choisissez-en une autre."}</p>
              ) : null}

              <label>{lang === "ar" ? "مرجع الدفع" : "Référence du paiement"}<input name="ref" required /></label>
              <label>{lang === "ar" ? "وصل الدفع (صورة أو PDF)" : "Reçu de paiement (image ou PDF)"}
                <input name="receipt" type="file" accept="image/*,application/pdf" required />
              </label>
              <span className="k" style={{ fontSize: 13 }}>{lang === "ar" ? "ترفق الصورة مع طلبك لتتحقق منها الإدارة قبل التأكيد." : "Jointe à votre commande pour vérification par l'administration avant confirmation."}</span>
              <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
                <button className="btn" type="submit" disabled={sending}>{sending ? (lang === "ar" ? "جارٍ الإرسال…" : "Envoi…") : (lang === "ar" ? "تأكيد الطلب" : "Confirmer la commande")}</button>
                <button className="btn o" type="button" onClick={() => setBuying(false)} disabled={sending}>{lang === "ar" ? "إلغاء" : "Annuler"}</button>
              </div>
            </form>
          )}
          {omsg ? <p className="ok">{omsg}</p> : null}
          {oerr ? <p className="err">{oerr}</p> : null}
          <p className="k" style={{ margin: 0, display: "flex", gap: 8 }}>
            <svg className="i" viewBox="0 0 24 24"><path d={IC.shield} /></svg>{t.secure}
          </p>
          <div style={{ borderTop: "1px solid var(--bd)", paddingTop: 12 }}>
            <PaymentBadges />
          </div>
          <h3>{t.inc}</h3>
          <span className="k">{t.incv}</span>
        </div>
      </div>
      {(view.description || view.tags.length > 0 || view.faq.length > 0) ? (
        <div className="card pinfo">
          {view.description ? (
            <div className="pinfo-desc">
              <h2 style={{ fontSize: 18, margin: "0 0 10px" }}>{lang === "ar" ? "الوصف" : "Description"}</h2>
              <RichText text={view.description} />
            </div>
          ) : null}
          {view.tags.length > 0 ? (
            <div className="ptags" style={{ marginTop: 12 }}>{view.tags.map((tg, i) => <span key={i} className="ptag">#{tg}</span>)}</div>
          ) : null}
          {view.faq.length > 0 ? (
            <div className="pfaq" style={{ marginTop: 14 }}>
              <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>{lang === "ar" ? "أسئلة شائعة" : "Questions fréquentes"}</h2>
              {view.faq.map((f, i) => (
                <details key={i} className="pfaq-i"><summary>{f.q}</summary><p>{f.a}</p></details>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>{t.rev}</h2>
          {revs.count > 0 ? <span className="row" style={{ gap: 8 }}><Stars n={revs.average} /> <b>{revs.average}</b> <span className="k">({revs.count})</span></span> : null}
        </div>

        {canReview ? (
          <form className="col" style={{ gap: 8, marginTop: 10, borderBottom: "1px solid var(--bd)", paddingBottom: 14 }} onSubmit={async (e) => {
            e.preventDefault();
            if (revBusy) return;
            const f = new FormData(e.currentTarget);
            const rating = Number(f.get("rating"));
            const comment = String(f.get("comment") || "");
            setRevBusy(true); setRevMsg("");
            try {
              const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: view!.id, rating, comment }) });
              const d = await res.json().catch(() => null);
              if (res.ok) { setRevMsg(lang === "ar" ? "شكراً! نُشر تقييمك." : "Merci ! Votre avis est publié."); loadReviews(); }
              else { setRevMsg(d?.message || (lang === "ar" ? "تعذّر نشر التقييم." : "Échec de l'envoi.")); }
            } finally { setRevBusy(false); }
          }}>
            <span className="k">{revs.mine ? (lang === "ar" ? "عدّل تقييمك" : "Modifier votre avis") : (lang === "ar" ? "قيّم هذا المنتج" : "Évaluez ce produit")}</span>
            <label style={{ fontSize: 13 }}>{lang === "ar" ? "النجوم" : "Note"}
              <select name="rating" defaultValue={String(revs.mine?.rating ?? 5)}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
              </select>
            </label>
            <textarea name="comment" defaultValue={revs.mine?.comment ?? ""} placeholder={lang === "ar" ? "تعليقك (اختياري)" : "Votre commentaire (optionnel)"} style={{ minHeight: 70 }} />
            <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
              <button className="btn" type="submit" disabled={revBusy}>{revBusy ? "…" : (revs.mine ? (lang === "ar" ? "تحديث" : "Mettre à jour") : (lang === "ar" ? "نشر التقييم" : "Publier l'avis"))}</button>
              {revMsg ? <span className="ok" style={{ margin: 0 }}>{revMsg}</span> : null}
            </div>
          </form>
        ) : null}

        {revs.reviews.length > 0 ? (
          <div className="col" style={{ gap: 14, marginTop: 12 }}>
            {revs.reviews.map((rv, i) => (
              <div key={i} className="col" style={{ gap: 4 }}>
                <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}><Stars n={rv.rating} size={14} /><b style={{ fontSize: 14 }}>{rv.buyerName}</b></div>
                {rv.comment ? <p style={{ margin: 0 }}>{rv.comment}</p> : null}
                {rv.sellerReply ? <p className="k" style={{ margin: "2px 0 0", paddingInlineStart: 12, borderInlineStart: "2px solid var(--bd)" }}><b>{lang === "ar" ? "ردّ البائع: " : "Réponse du vendeur : "}</b>{rv.sellerReply}</p> : null}
              </div>
            ))}
          </div>
        ) : <span className="k" style={{ display: "block", marginTop: 10 }}>{t.norev}</span>}
      </div>

      {!mock ? (
        <div className="card">
          <div className="qa-head">
            <span className="qa-head-ic" aria-hidden>💬</span>
            <div>
              <h2 style={{ fontSize: 17, margin: 0 }}>
                {lang === "ar" ? "أسئلة وأجوبة" : "Questions & réponses"}
                {questions.length > 0 ? <span className="qa-count">{questions.length}</span> : null}
              </h2>
              <span className="k" style={{ fontSize: 12.5 }}>{lang === "ar" ? "أسئلة المشترين وإجابات البائع" : "Questions des acheteurs, réponses du vendeur"}</span>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setQMsg(""); setQOk(false);
              const text = qText.trim();
              if (text.length < 3) return;
              setQBusy(true);
              try {
                const res = await fetch(`/api/products/${id}/questions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text }) });
                const d = await res.json().catch(() => null);
                if (res.status === 401) setQMsg(lang === "ar" ? "سجّل الدخول لطرح سؤال." : "Connectez-vous pour poser une question.");
                else if (res.status === 429) setQMsg(lang === "ar" ? "لا يمكنك طرح أكثر من 3 أسئلة على هذا المنتج." : "Vous ne pouvez pas poser plus de 3 questions sur ce produit.");
                else if (res.ok) {
                  setQText("");
                  setQOk(true);
                  setQMsg(d?.masked
                    ? (lang === "ar" ? "نُشر سؤالك. (أُخفيت أرقام/روابط — التواصل يبقى داخل المنصّة)" : "Question publiée. (Coordonnées masquées — échanges sur la plateforme)")
                    : (lang === "ar" ? "نُشر سؤالك ✓" : "Question publiée ✓"));
                  loadQuestions();
                } else setQMsg(d?.message || (lang === "ar" ? "تعذّر الإرسال." : "Échec de l'envoi."));
              } finally { setQBusy(false); }
            }}
            className="col"
            style={{ gap: 8, marginTop: 8 }}
          >
            <textarea value={qText} onChange={(e) => setQText(e.target.value)} maxLength={500} placeholder={lang === "ar" ? "اطرح سؤالك عن هذا المنتج… (ممنوع مشاركة أرقام أو روابط)" : "Posez votre question… (pas de numéros ni de liens)"} style={{ minHeight: 70 }} />
            {qMsg ? <span style={{ fontSize: 13, fontWeight: 600, color: qOk ? "var(--ok)" : "#b42318" }}>{qMsg}</span> : null}
            <button className="btn s" type="submit" disabled={qBusy} style={{ justifySelf: "start" }}>{qBusy ? "…" : (lang === "ar" ? "إرسال السؤال" : "Envoyer")}</button>
          </form>

          {questions.length > 0 ? (
            <div className="col" style={{ gap: 16, marginTop: 16 }}>
              {(showAllQ ? questions : questions.slice(0, 3)).map((q) => {
                const sellerInit = (view.store || "?").trim().charAt(0).toUpperCase();
                const askerInit = (q.askerName || "?").trim().charAt(0).toUpperCase();
                return (
                  <div key={q.id} className="qa-conv">
                    <div className="qa-row">
                      <div className="qa-av qa-av-q" aria-hidden>{askerInit}</div>
                      <div className="qa-bub qa-q">
                        <div className="qa-meta"><b>{q.askerName}</b>{q.createdAt ? <span>{ago(q.createdAt)}</span> : null}</div>
                        {q.question}
                      </div>
                    </div>
                    {q.answer ? (
                      <div className="qa-row qa-seller">
                        <div className="qa-bub qa-a">
                          <div className="qa-meta">
                            <b>{view.store}{view.storeVerified ? <span className="qa-vrf" title={lang === "ar" ? "بائع موثّق" : "Vendeur vérifié"}>✓</span> : null}</b>
                            {q.answeredAt ? <span>{ago(q.answeredAt)}</span> : null}
                          </div>
                          {q.answer}
                        </div>
                        <div className="qa-av qa-av-a" aria-hidden>{sellerInit}</div>
                      </div>
                    ) : q.mine ? (
                      <div className="qa-row qa-seller">
                        <span className="qa-wait">{lang === "ar" ? "⏳ سؤالك قيد الانتظار — يظهر للجميع بعد ردّ البائع" : "⏳ Votre question est en attente — visible par tous après la réponse"}</span>
                      </div>
                    ) : null}
                  </div>
                );
              })}
              {questions.length > 3 && !showAllQ ? (
                <button type="button" className="btn o s" onClick={() => setShowAllQ(true)} style={{ justifySelf: "center" }}>
                  {lang === "ar" ? `عرض كل الأسئلة (${questions.length})` : `Voir toutes les questions (${questions.length})`}
                </button>
              ) : null}
            </div>
          ) : (
            <div className="qa-empty">
              <span className="qa-empty-ic" aria-hidden>🙋</span>
              <b>{lang === "ar" ? "لا توجد أسئلة بعد" : "Aucune question pour l'instant"}</b>
              <span className="k">{lang === "ar" ? "كن أول من يسأل عن هذا المنتج." : "Soyez le premier à poser une question."}</span>
            </div>
          )}
        </div>
      ) : null}

      <section>
        <div className="sec-h"><h2>{t.rel}</h2></div>
        <div className="grid">{related.map((r) => <ProductCard key={r.id} id={r.id} />)}</div>
      </section>

      {zoom && view.images.length > 0 ? (
        <div className="gal-lightbox" onClick={() => setZoom(false)} role="dialog" aria-modal="true">
          <button type="button" className="gal-lb-close" aria-label={lang === "ar" ? "إغلاق" : "Fermer"} onClick={() => setZoom(false)}>×</button>
          <img className="gal-lb-img" src={view.images[Math.min(shot, view.images.length - 1)]} alt={view.name} onClick={(e) => e.stopPropagation()} />
          {view.images.length > 1 ? (
            <>
              <button type="button" className="gal-nav gal-prev" onClick={(e) => { e.stopPropagation(); nextShot(-1); }} aria-label={lang === "ar" ? "السابق" : "Précédent"}>‹</button>
              <button type="button" className="gal-nav gal-next" onClick={(e) => { e.stopPropagation(); nextShot(1); }} aria-label={lang === "ar" ? "التالي" : "Suivant"}>›</button>
              <span className="gal-count">{Math.min(shot, view.images.length - 1) + 1}/{view.images.length}</span>
            </>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
