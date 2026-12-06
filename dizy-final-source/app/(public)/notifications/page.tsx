"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { notifLabel } from "@/lib/notif-labels";
import { SkeletonList } from "@/components/Skeleton";

type Notif = { id: string; type: string; body: string; read: boolean; createdAt: string };

export default function NotificationsPage() {
  const { lang } = useLang();
  const [state, setState] = useState<"loading" | "auth" | "ok">("loading");
  const [list, setList] = useState<Notif[]>([]);

  useEffect(() => {
    let on = true;
    (async () => {
      const res = await fetch("/api/notifications");
      if (!on) return;
      if (res.status === 401) { setState("auth"); return; }
      const d = await res.json().catch(() => null);
      setList(d?.notifications ?? []);
      setState("ok");
      // Marque tout comme lu.
      if ((d?.unread ?? 0) > 0) fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => {});
    })();
    return () => { on = false; };
  }, []);

  if (state === "loading") return <SkeletonList rows={5} />;
  if (state === "auth")
    return <div className="empty"><b>{lang === "ar" ? "سجّل الدخول لرؤية إشعاراتك" : "Connectez-vous pour voir vos notifications"}</b><Link className="btn" href="/login">{lang === "ar" ? "تسجيل الدخول" : "Se connecter"}</Link></div>;

  return (
    <>
      <h1>{lang === "ar" ? "الإشعارات" : "Notifications"}</h1>
      {list.length === 0 ? (
        <div className="empty"><b>{lang === "ar" ? "لا توجد إشعارات بعد" : "Aucune notification pour l'instant"}</b></div>
      ) : (
        <div className="col" style={{ gap: 10 }}>
          {list.map((n) => (
            <div key={n.id} className="card" style={{ padding: "12px 16px", display: "flex", gap: 12, alignItems: "flex-start", borderInlineStart: n.read ? "3px solid transparent" : "3px solid var(--pk, #fb5e12)" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 14 }}>{notifLabel(n.type, lang === "ar" ? "ar" : "fr")}</b>
                {n.body ? <p className="k" style={{ margin: "2px 0 0" }}>{n.type === "PAYOUT_PAID" ? `${n.body} DZD` : n.body}</p> : null}
                <span className="k" style={{ fontSize: 12 }} dir="ltr">{new Date(n.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
