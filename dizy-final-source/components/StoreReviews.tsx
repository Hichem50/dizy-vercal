"use client";

import { useState } from "react";
import { useLang } from "@/components/LangProvider";

export type Review = { id: string; rating: number; comment: string | null; sellerReply: string | null; verified: boolean; buyerName: string | null; createdAt: string };
export type Eligible = { loggedIn: boolean; isOwner: boolean; canReview: boolean; hasReviewed: boolean; mine: { rating: number; comment: string } | null };
export type ReviewsData = { average: number; count: number; reviews: Review[]; eligible: Eligible };

const TX = {
  ar: {
    tab: "التقييمات والآراء", none: "لا تقييمات بعد — كن أوّل من يقيّم.",
    verified: "مشترٍ موثّق", visitor: "زائر", reply: "ردّ البائع",
    rateTitle: "قيّم هذا المتجر", editTitle: "عدّل تقييمك", commentPh: "اكتب رأيك (اختياري)…", send: "أرسل", saving: "…", thanks: "شكرًا على رأيك!",
    fbTitle: "أرسل ملاحظة خاصّة للبائع", fbSub: "تصل للبائع وحده، لا تظهر علنًا.", fbPh: "ملاحظتك…", fbSend: "إرسال", fbSent: "وصلت للبائع. شكرًا!",
    login: "سجّل الدخول للتقييم.", err: "تعذّر الحفظ.",
  },
  fr: {
    tab: "Avis & opinions", none: "Pas encore d'avis — soyez le premier.",
    verified: "Acheteur vérifié", visitor: "Visiteur", reply: "Réponse du vendeur",
    rateTitle: "Notez cette boutique", editTitle: "Modifier votre avis", commentPh: "Votre avis (facultatif)…", send: "Envoyer", saving: "…", thanks: "Merci pour votre avis !",
    fbTitle: "Message privé au vendeur", fbSub: "Visible par le vendeur seul, jamais en public.", fbPh: "Votre message…", fbSend: "Envoyer", fbSent: "Envoyé au vendeur. Merci !",
    login: "Connectez-vous pour noter.", err: "Échec de l'enregistrement.",
  },
};

function Stars({ value, size = 15 }: { value: number; size?: number }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value}/5`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= Math.round(value) ? "s on" : "s"}>★</span>)}
    </span>
  );
}
function StarPick({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <span className="starpick" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button type="button" key={i} className={i <= (hover || value) ? "s on" : "s"} onMouseEnter={() => setHover(i)} onClick={() => onChange(i)} aria-label={`${i}/5`}>★</button>
      ))}
    </span>
  );
}

// Petite pastille de note — « lsaqa » à placer dans l'en-tête de la boutique.
export function RatingSticker({ average, count }: { average: number; count: number }) {
  if (!count) return null;
  return (
    <span className="rsticker"><span className="st">★</span><b>{average.toFixed(1)}</b><span className="c">({count})</span></span>
  );
}

// Tabulette compacte et élégante (remplace l'ancien gros bloc).
export function StoreReviews({ slug, data, onReload }: { slug: string; data: ReviewsData | null; onReload: () => void }) {
  const { lang } = useLang();
  const t = TX[lang === "ar" ? "ar" : "fr"];
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [fbOpen, setFbOpen] = useState(false);
  const [fbMsg, setFbMsg] = useState("");
  const [fbSent, setFbSent] = useState(false);
  const [primed, setPrimed] = useState(false);

  if (!data) return null;
  const { average, count, reviews, eligible } = data;

  // pré-remplit le formulaire avec l'avis existant, une fois.
  if (!primed && eligible?.mine) { setRating(eligible.mine.rating); setComment(eligible.mine.comment ?? ""); setPrimed(true); }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (rating < 1) return;
    setSaving(true);
    const res = await fetch(`/api/stores/${slug}/reviews`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, comment }) });
    setSaving(false);
    if (res.ok) { setDone(true); onReload(); } else setErr(t.err);
  }
  async function sendFb(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (fbMsg.trim().length < 3) return;
    const res = await fetch(`/api/stores/${slug}/feedback`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: fbMsg }) });
    if (res.ok) { setFbSent(true); setFbMsg(""); setFbOpen(false); } else setErr(t.err);
  }

  return (
    <div className="revtab">
      <button className="revbar" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="revbar-l">
          {count > 0 ? <><Stars value={average} size={16} /><b className="revbar-avg">{average.toFixed(1)}</b><span className="k">({count})</span></> : <span className="st-dim">★</span>}
          <span className="revbar-t">{t.tab}</span>
        </span>
        <span className={"revbar-ch" + (open ? " o" : "")}>⌄</span>
      </button>

      {open ? (
        <div className="revbody">
          {/* noter : tout utilisateur connecté */}
          {eligible?.canReview ? (
            done ? <p className="sr-thanks">{t.thanks}</p> : (
              <form className="rate-row" onSubmit={submit}>
                <span className="rate-lbl">{eligible.hasReviewed ? t.editTitle : t.rateTitle}</span>
                <StarPick value={rating} onChange={setRating} />
                <input className="rate-cm" value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t.commentPh} maxLength={500} />
                <button className="btn sm" type="submit" disabled={saving || rating < 1}>{saving ? t.saving : t.send}</button>
              </form>
            )
          ) : eligible && !eligible.loggedIn ? <p className="k">{t.login}</p> : null}
          {err ? <p className="err">{err}</p> : null}

          {/* liste compacte */}
          {reviews.length > 0 ? (
            <ul className="sr-list">
              {reviews.map((r) => (
                <li key={r.id} className="sr-item">
                  <div className="sr-item-top">
                    <Stars value={r.rating} />
                    <span className="sr-who">{r.buyerName || "—"}
                      {r.verified ? <span className="sr-vb">{t.verified}</span> : <span className="sr-vz">{t.visitor}</span>}
                    </span>
                  </div>
                  {r.comment ? <p className="sr-cm">{r.comment}</p> : null}
                  {r.sellerReply ? <div className="sr-reply"><b>{t.reply}:</b> {r.sellerReply}</div> : null}
                </li>
              ))}
            </ul>
          ) : <p className="k" style={{ margin: 0 }}>{t.none}</p>}

          {/* message privé au vendeur */}
          {eligible?.loggedIn && !eligible?.isOwner ? (
            <div className="sr-fb">
              {fbSent ? <p className="sr-thanks">{t.fbSent}</p>
                : !fbOpen ? <button className="sr-fb-toggle" onClick={() => setFbOpen(true)}>✎ {t.fbTitle}</button>
                : (
                  <form className="col" onSubmit={sendFb} style={{ gap: 8 }}>
                    <span className="k">{t.fbSub}</span>
                    <textarea value={fbMsg} onChange={(e) => setFbMsg(e.target.value)} placeholder={t.fbPh} maxLength={1000} rows={3} />
                    <button className="btn sm" type="submit" disabled={fbMsg.trim().length < 3}>{t.fbSend}</button>
                  </form>
                )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
