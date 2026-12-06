"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { SkeletonList } from "@/components/Skeleton";

type Msg = { id: string; body: string; fromAdmin: boolean; createdAt: string };

export default function SupportPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [state, setState] = useState<"loading" | "auth" | "ok">("loading");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);

  const load = () => fetch("/api/support").then((r) => (r.status === 401 ? "auth" : r.json())).then((d) => {
    if (d === "auth") { setState("auth"); return; }
    setMsgs(d?.messages ?? []); setState("ok");
  }).catch(() => setState("ok"));

  useEffect(() => { load(); }, []);

  if (state === "loading") return <SkeletonList rows={4} />;
  if (state === "auth")
    return <div className="empty"><b>{ar ? "سجّل الدخول للتواصل مع الدعم" : "Connectez-vous pour contacter le support"}</b><Link className="btn" href="/login">{ar ? "تسجيل الدخول" : "Se connecter"}</Link></div>;

  return (
    <>
      <h1>{ar ? "الدعم" : "Support"}</h1>
      <p className="note">{ar ? "راسل فريق الإدارة لأي مشكلة في طلب، منتج، أو حسابك." : "Écrivez à l'équipe pour tout problème de commande, de produit ou de compte."}</p>
      <div className="card">
        <div className="col" style={{ gap: 8, marginBottom: 12 }}>
          {msgs.length === 0 ? <span className="k">{ar ? "لا رسائل بعد." : "Aucun message."}</span> : msgs.map((m) => (
            <div key={m.id} style={{ alignSelf: m.fromAdmin ? "flex-start" : "flex-end", maxWidth: "80%", background: m.fromAdmin ? "var(--bg2,#f0f0f0)" : "var(--pk,#fb5e12)", color: m.fromAdmin ? "inherit" : "#fff", padding: "8px 12px", borderRadius: 12 }}>
              {m.fromAdmin ? <b style={{ fontSize: 12, display: "block", opacity: 0.7 }}>{ar ? "الإدارة" : "Administration"}</b> : null}
              {m.body}
            </div>
          ))}
        </div>
        <form className="row" style={{ gap: 8 }} onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const el = e.currentTarget.elements.namedItem("b") as HTMLInputElement;
          const v = el.value.trim();
          if (!v) return;
          setBusy(true);
          try {
            const res = await fetch("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: v }) });
            if (res.ok) { el.value = ""; load(); }
          } finally { setBusy(false); }
        }}>
          <input name="b" placeholder={ar ? "اكتب رسالتك…" : "Votre message…"} style={{ flex: 1 }} />
          <button className="btn" type="submit" disabled={busy}>{ar ? "إرسال" : "Envoyer"}</button>
        </form>
      </div>
    </>
  );
}
