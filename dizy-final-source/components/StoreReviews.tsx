"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";

type Review = { id: string; rating: number; comment: string | null; sellerReply: string | null; buyerName: string | null; createdAt: string };
type Eligible = { loggedIn: boolean; isOwner: boolean; canReview: boolean; hasReviewed: boolean; mine: { rating: number; comment: string } | null };

const TX = {
  ar: {
    heading: "تقييمات المتجر", none: "لا توجد تقييمات بعد.", onlyBuyers: "يقيّم المتجرَ المشترونَ الموثّقون فقط.",
    verified: "مشترٍ موثّق", reply: "ردّ البائع", average: "من ٥",
    nudgeTitle: "اشتريتَ من هذا المتجر؟", nudgeSub: "شارك تقييمك — يساعد غيرك ويشجّع البائع.", nudgeBtn: "اترك تقييمًا", later: "لاحقًا",
    yourRating: "تقييمك", editRating: "عدّل تقييمك", commentPh: "اكتب ملاحظتك (اختياري)…", send: "أرسل التقييم", saving: "جارٍ الحفظ…", thanks: "شكرًا على تقييمك!",
    fbTitle: "ملاحظة خاصّة للبائع", fbSub: "اقتراح أو نقد بنّاء — يصل للبائع وحده، ولا يظهر علنًا.", fbPh: "اكتب ملاحظتك للبائع…", fbSend: "إرسال", fbSent: "تمّ الإرسال للبائع. شكرًا!",
    loginToFb: "سجّل الدخول لإرسال ملاحظة.", err: "تعذّر الحفظ، حاول لاحقًا.",
  },
  fr: {
    heading: "Avis de la boutique", none: "Pas encore d'avis.", onlyBuyers: "Seuls les acheteurs vérifiés peuvent noter la boutique.",
    verified: "Acheteur vérifié", reply: "Réponse du vendeur", average: "/ 5",
    nudgeTitle: "Vous avez acheté ici ?", nudgeSub: "Partagez votre avis — ça aide les autres et encourage le vendeur.", nudgeBtn: "Laisser un avis", later: "Plus tard",
    yourRating: "Votre note", editRating: "Modifier votre avis", commentPh: "Votre commentaire (facultatif)…", send: "Envoyer l'avis", saving: "Enregistrement…", thanks: "Merci pour votre avis !",
    fbTitle: "Message privé au vendeur", fbSub: "Suggestion ou critique constructive — visible par le vendeur seul, jamais en public.", fbPh: "Votre message au vendeur…", fbSend: "Envoyer", fbSent: "Envoyé au vendeur. Merci !",
    loginToFb: "Connectez-vous pour envoyer un message.", err: "Échec, réessayez plus tard.",
  },
};

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${value}/5`} style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(value) ? "s on" : "s"}>★</span>
      ))}
    </span>
  );
}

function StarPick({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <span className="starpick" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          type="button" key={i} className={i <= (hover || value) ? "s on" : "s"}
          onMouseEnter={() => setHover(i)} onClick={() => onChange(i)} aria-label={`${i}/5`}
        >★</button>
      ))}
    </span>
  );
}

export function StoreReviews({ slug, storeName }: { slug: string; storeName: string }) {
  const { lang } = useLang();
  const t = TX[lang === "ar" ? "ar" : "fr"];
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [elig, setElig] = useState<Eligible | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [dismissed, setDismissed] = useState(true);

  const [fbOpen, setFbOpen] = useState(false);
  const [fbMsg, setFbMsg] = useState("");
  const [fbSent, setFbSent] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  function load() {
    fetch(`/api/stores/${slug}/reviews`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setAverage(d.average ?? 0); setCount(d.count ?? 0);
        setReviews(d.reviews ?? []);
        setElig(d.eligible ?? null);
        if (d.eligible?.mine) { setRating(d.eligible.mine.rating); setComment(d.eligible.mine.comment ?? ""); }
        // nudge : affiché si éligible, pas encore noté, et pas déjà écarté
        const seen = typeof window !== "undefined" && localStorage.getItem("dizy_nudge_" + slug) === "1";
        setDismissed(seen || !d.eligible?.canReview || d.eligible?.hasReviewed);
      })
      .catch(() => {});
  }
  useEffect(load, [slug]);

  function openForm() {
    setDismissed(true); setFormOpen(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }
  function dismissNudge() {
    setDismissed(true);
    try { localStorage.setItem("dizy_nudge_" + slug, "1"); } catch { /* ignore */ }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (rating < 1) return;
    setSaving(true);
    const res = await fetch(`/api/stores/${slug}/reviews`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    setSaving(false);
    if (res.ok) { setDone(true); setFormOpen(false); load(); }
    else setErr(t.err);
  }

  async function sendFeedback(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (fbMsg.trim().length < 3) return;
    const res = await fetch(`/api/stores/${slug}/feedback`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: fbMsg }),
    });
    if (res.ok) { setFbSent(true); setFbMsg(""); setFbOpen(false); }
    else setErr(t.err);
  }

  const showNudge = elig?.canReview && !elig?.hasReviewed && !dismissed && !formOpen;
  const canReview = elig?.canReview;
  const canFeedback = elig?.loggedIn && !elig?.isOwner;

  return (
    <section className="sr card">
      {/* en-tête : moyenne + nombre */}
      <div className="sr-head">
        <h2 className="sr-title">{t.heading}</h2>
        {count > 0 ? (
          <div className="sr-avg">
            <b>{average.toFixed(1)}</b><span className="sr-of">{t.average}</span>
            <Stars value={average} size={18} />
            <span className="k">({count})</span>
          </div>
        ) : <span className="k">{t.none}</span>}
      </div>

      {/* nudge discret, animé, fermable */}
      {showNudge ? (
        <div className="sr-nudge">
          <div className="sr-nudge-tx"><b>{t.nudgeTitle}</b><span>{t.nudgeSub}</span></div>
          <div className="sr-nudge-ac">
            <button className="btn sm" onClick={openForm}>{t.nudgeBtn}</button>
            <button className="btn ghost sm" onClick={dismissNudge}>{t.later}</button>
          </div>
        </div>
      ) : null}

      {/* formulaire de notation (acheteur vérifié) */}
      {canReview ? (
        <div className="sr-form" ref={formRef}>
          {done ? <p className="sr-thanks">{t.thanks}</p> : null}
          {!formOpen && !done ? (
            <button className="btn ghost sm" onClick={() => setFormOpen(true)}>
              {elig?.hasReviewed ? t.editRating : t.nudgeBtn}
            </button>
          ) : null}
          {formOpen ? (
            <form onSubmit={submit} className="col">
              {err ? <p className="err">{err}</p> : null}
              <label>{t.yourRating}<StarPick value={rating} onChange={setRating} /></label>
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t.commentPh} maxLength={500} rows={3} />
              <button className="btn sm" type="submit" disabled={saving || rating < 1}>{saving ? t.saving : t.send}</button>
            </form>
          ) : null}
        </div>
      ) : elig?.loggedIn && !elig?.isOwner ? (
        <p className="k sr-hint">{t.onlyBuyers}</p>
      ) : null}

      {/* liste des avis */}
      {reviews.length > 0 ? (
        <ul className="sr-list">
          {reviews.map((r) => (
            <li key={r.id} className="sr-item">
              <div className="sr-item-top">
                <Stars value={r.rating} />
                <span className="sr-who">{r.buyerName || "—"} <span className="sr-vb">{t.verified}</span></span>
              </div>
              {r.comment ? <p className="sr-cm">{r.comment}</p> : null}
              {r.sellerReply ? (
                <div className="sr-reply"><b>{t.reply}:</b> {r.sellerReply}</div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {/* message privé au vendeur */}
      <div className="sr-fb">
        {fbSent ? <p className="sr-thanks">{t.fbSent}</p> : canFeedback ? (
          !fbOpen ? (
            <button className="sr-fb-toggle" onClick={() => setFbOpen(true)}>✎ {t.fbTitle}</button>
          ) : (
            <form onSubmit={sendFeedback} className="col">
              <b className="sr-fb-h">{t.fbTitle}</b>
              <span className="k">{t.fbSub}</span>
              <textarea value={fbMsg} onChange={(e) => setFbMsg(e.target.value)} placeholder={t.fbPh} maxLength={1000} rows={3} />
              <button className="btn sm" type="submit" disabled={fbMsg.trim().length < 3}>{t.fbSend}</button>
            </form>
          )
        ) : null}
      </div>
    </section>
  );
}
