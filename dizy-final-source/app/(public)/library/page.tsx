"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { IC } from "@/lib/icons";

type Order = { id: string; status: string; title: string | null; price: number; token: string | null; licenseKey: string | null; tierName: string | null };

export default function LibraryPage() {
  const { t, lang, money } = useLang();
  const [user, setUser] = useState<null | { email: string }>(null);
  const [checked, setChecked] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // Les deux requêtes partent en parallèle (au lieu de l'une après l'autre) pour réduire l'attente.
    Promise.all([
      fetch("/api/me").then((r) => (r.ok ? r.json() : { user: null })).catch(() => ({ user: null })),
      fetch("/api/orders?mine=1").then((r) => (r.ok ? r.json() : { orders: [] })).catch(() => ({ orders: [] })),
    ])
      .then(([me, o]) => {
        setUser(me.user);
        if (me.user) setOrders(o.orders ?? []);
      })
      .finally(() => setChecked(true));
  }, []);

  async function download(token: string) {
    setMsg("");
    const res = await fetch("/api/download/" + token);
    const d = await res.json().catch(() => null);
    if (res.ok && d?.url) {
      window.location.href = d.url;
    } else {
      setMsg(
        d?.message ||
          (lang === "ar"
            ? "الملف غير متاح. تأكّد أن البائع رفع ملف المنتج، أو تواصل مع الدعم."
            : "Fichier indisponible. Vérifiez que le vendeur a bien téléversé le fichier, ou contactez le support.")
      );
    }
  }

  const statusLabel = (s: string) =>
    s === "PAID" ? (lang === "ar" ? "مدفوع" : "Payé")
      : s === "REFUNDED" ? (lang === "ar" ? "ملغى" : "Annulé")
        : (lang === "ar" ? "في انتظار تأكيد الإدارة" : "En attente de confirmation");

  if (!checked)
    return (
      <>
        <div className="sk sk-l" style={{ width: 170, height: 26, marginBottom: 12 }} />
        <div className="sk sk-l" style={{ width: 280 }} />
        <div className="card" style={{ marginTop: 14 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderTop: i ? "1px solid var(--bd)" : "none" }}>
              <div className="sk sk-l" style={{ flex: 1, height: 14 }} />
              <div className="sk sk-l" style={{ width: 70, height: 14 }} />
              <div className="sk" style={{ width: 90, height: 24, borderRadius: 999 }} />
            </div>
          ))}
        </div>
      </>
    );

  if (!user)
    return (
      <>
        <h1>{t.lib}</h1>
        <div className="card">
          <div className="empty">
            <svg className="i" viewBox="0 0 24 24"><path d={IC.lock} /></svg>
            <b>{t.needLogin}</b>
            <Link className="btn" href="/login">{t.goLogin}</Link>
          </div>
        </div>
      </>
    );

  return (
    <>
      <h1>{t.lib}</h1>
      <p className="note">{t.libHint}</p>
      {msg ? <p className="err">{msg}</p> : null}
      {orders.length === 0 ? (
        <div className="card">
          <div className="empty">
            <svg className="i" viewBox="0 0 24 24"><path d={IC.lib} /></svg>
            <b>{t.libEmpty}</b>
            <Link className="btn" href="/catalogue">{t.c1}</Link>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="tw"><table>
            <thead><tr>
              <th>{lang === "ar" ? "المنتج" : "Produit"}</th>
              <th>{lang === "ar" ? "السعر" : "Prix"}</th>
              <th>{lang === "ar" ? "الحالة" : "Statut"}</th>
              <th></th>
            </tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    {o.title ?? "—"}
                    {o.tierName ? <span className="k" style={{ display: "block", fontSize: 12 }}>{o.tierName}</span> : null}
                    {o.licenseKey ? (
                      <span className="lickey" dir="ltr">
                        <code>{o.licenseKey}</code>
                        <button type="button" title={lang === "ar" ? "نسخ" : "Copier"} onClick={() => { try { navigator.clipboard.writeText(o.licenseKey!); } catch {} }}>⧉</button>
                      </span>
                    ) : null}
                  </td>
                  <td className="n">{money(o.price)}</td>
                  <td><span className={"chip " + (o.status === "PAID" ? "ok" : o.status === "REFUNDED" ? "er" : "wa")}>{statusLabel(o.status)}</span></td>
                  <td className="n">
                    {o.status === "PAID" && o.token
                      ? <button className="btn s" onClick={() => download(o.token!)}>{lang === "ar" ? "تحميل" : "Télécharger"}</button>
                      : <span className="k">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      )}
    </>
  );
}
