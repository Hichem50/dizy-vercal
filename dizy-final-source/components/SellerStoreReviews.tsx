"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";

type SR = { id: string; rating: number; comment: string | null; sellerReply: string | null; hidden: boolean; buyerName: string | null; createdAt: string };
type FB = { id: string; message: string; read: boolean; senderName: string | null; createdAt: string };

const TX = {
  ar: { h: "تقييم المتجر", none: "لا تقييمات للمتجر بعد.", reply: "ردّ…", replyBtn: "ردّ", yourReply: "ردّك: ", hidden: "مخفيّ من الأدمن",
    fbH: "ملاحظات خاصّة", fbNone: "لا ملاحظات خاصّة بعد.", fbNew: "جديد", read: "تمّت القراءة", markRead: "تحديد كمقروء", by: "من" },
  fr: { h: "Avis de la boutique", none: "Pas encore d'avis sur la boutique.", reply: "Répondre…", replyBtn: "Répondre", yourReply: "Votre réponse : ", hidden: "Masqué par l'admin",
    fbH: "Messages privés", fbNone: "Aucun message privé.", fbNew: "Nouveau", read: "Lu", markRead: "Marquer lu", by: "De" },
};

export function SellerStoreReviews({ onToast }: { onToast?: (m: string) => void }) {
  const { lang } = useLang();
  const t = TX[lang === "ar" ? "ar" : "fr"];
  const [reviews, setReviews] = useState<SR[]>([]);
  const [feedback, setFeedback] = useState<FB[]>([]);

  function load() {
    fetch("/api/store/reviews").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setReviews(d.reviews ?? []); }).catch(() => {});
    fetch("/api/store/feedback").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setFeedback(d.feedback ?? []); }).catch(() => {});
  }
  useEffect(load, []);

  async function reply(id: string, text: string) {
    const res = await fetch("/api/store/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reviewId: id, reply: text }) });
    if (res.ok) { onToast?.(lang === "ar" ? "تمّ نشر ردّك." : "Réponse publiée."); load(); }
  }
  async function markRead(id: string) {
    await fetch("/api/store/feedback", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    load();
  }

  return (
    <>
      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 17, marginTop: 0 }}>{t.h}</h2>
        {reviews.length === 0 ? <span className="k">{t.none}</span> : (
          <div className="col" style={{ gap: 14 }}>
            {reviews.map((rv) => (
              <div key={rv.id} className="col" style={{ gap: 6, borderBottom: "1px solid var(--bd)", paddingBottom: 12 }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span style={{ color: "#d9a21b" }}>{"★".repeat(rv.rating)}<span style={{ color: "var(--bd)" }}>{"★".repeat(5 - rv.rating)}</span></span>
                  <span className="k" style={{ fontSize: 13 }}>{rv.buyerName || "—"}{rv.hidden ? ` · ${t.hidden}` : ""}</span>
                </div>
                {rv.comment ? <p style={{ margin: 0 }}>{rv.comment}</p> : null}
                {rv.sellerReply ? (
                  <p className="k" style={{ margin: "2px 0 0", paddingInlineStart: 12, borderInlineStart: "2px solid var(--bd)" }}><b>{t.yourReply}</b>{rv.sellerReply}</p>
                ) : (
                  <form className="row" style={{ gap: 8, marginTop: 4 }} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const v = String(f.get("r") || "").trim(); if (v) reply(rv.id, v); }}>
                    <input name="r" placeholder={t.reply} style={{ flex: 1 }} />
                    <button className="btn s" type="submit">{t.replyBtn}</button>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 17, marginTop: 0 }}>{t.fbH}</h2>
        {feedback.length === 0 ? <span className="k">{t.fbNone}</span> : (
          <div className="col" style={{ gap: 12 }}>
            {feedback.map((f) => (
              <div key={f.id} className="col" style={{ gap: 4, borderBottom: "1px solid var(--bd)", paddingBottom: 10 }}>
                <div className="row" style={{ justifyContent: "space-between", gap: 8 }}>
                  <span className="k" style={{ fontSize: 12 }}>{t.by} {f.senderName || "—"}</span>
                  {f.read ? <span className="k" style={{ fontSize: 12 }}>{t.read}</span>
                    : <button className="btn s o" type="button" onClick={() => markRead(f.id)}>{t.markRead}</button>}
                </div>
                <p style={{ margin: 0 }}>{f.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
