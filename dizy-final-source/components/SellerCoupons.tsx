"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";

type Coupon = { id: string; code: string; kind: "PERCENT" | "FIXED"; value: number; active: boolean; max_uses: number | null; used_count: number; expires_at: string | null };

const TX = {
  ar: { h: "رموز الخصم", none: "لا رموز بعد.", create: "إنشاء رمز", code: "الرمز", kind: "النوع", percent: "نسبة %", fixed: "مبلغ ثابت", value: "القيمة", maxUses: "حدّ الاستخدام (اختياريّ)", expires: "تاريخ الانتهاء (اختياريّ)", add: "أضف", used: "مُستخدَم", of: "من", on: "مُفعَّل", off: "موقوف", enable: "تفعيل", disable: "إيقاف", del: "حذف", dup: "هذا الرمز موجود مسبقًا.", bad: "تحقّق من القيمة (نسبة ≤ 90)." },
  fr: { h: "Codes promo", none: "Aucun code.", create: "Créer un code", code: "Code", kind: "Type", percent: "Pourcentage %", fixed: "Montant fixe", value: "Valeur", maxUses: "Limite d'usage (option)", expires: "Expiration (option)", add: "Ajouter", used: "Utilisé", of: "sur", on: "Actif", off: "Inactif", enable: "Activer", disable: "Désactiver", del: "Supprimer", dup: "Ce code existe déjà.", bad: "Vérifiez la valeur (pourcentage ≤ 90)." },
};

export function SellerCoupons() {
  const { lang } = useLang();
  const t = TX[lang === "ar" ? "ar" : "fr"];
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [kind, setKind] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [err, setErr] = useState("");

  function load() {
    fetch("/api/store/coupons").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setCoupons(d.coupons ?? []); }).catch(() => {});
  }
  useEffect(load, []);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/store/coupons", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: f.get("code"), kind, value: f.get("value"), maxUses: f.get("max") || null, expiresAt: f.get("exp") || null }),
    });
    if (res.ok) { (e.target as HTMLFormElement).reset(); load(); }
    else if (res.status === 409) setErr(t.dup);
    else setErr(t.bad);
  }
  async function toggle(c: Coupon) {
    await fetch("/api/store/coupons", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, active: !c.active }) });
    load();
  }
  async function remove(id: string) {
    await fetch("/api/store/coupons", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, delete: true }) });
    load();
  }

  return (
    <div className="card">
      <h2 style={{ fontSize: 17, marginTop: 0 }}>{t.h}</h2>
      <form className="col" onSubmit={create} style={{ gap: 10, borderBottom: "1px solid var(--bd)", paddingBottom: 14, marginBottom: 12 }}>
        {err ? <p className="err" style={{ margin: 0 }}>{err}</p> : null}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>{t.code}<input name="code" required placeholder="SOLDE20" dir="ltr" /></label>
          <label>{t.kind}
            <select value={kind} onChange={(e) => setKind(e.target.value as any)}>
              <option value="PERCENT">{t.percent}</option>
              <option value="FIXED">{t.fixed}</option>
            </select>
          </label>
          <label>{t.value}<input name="value" type="number" min={1} required placeholder={kind === "PERCENT" ? "20" : "500"} /></label>
          <label>{t.maxUses}<input name="max" type="number" min={1} /></label>
          <label>{t.expires}<input name="exp" type="date" /></label>
        </div>
        <button className="btn sm" type="submit" style={{ alignSelf: "flex-start" }}>{t.add}</button>
      </form>

      {coupons.length === 0 ? <span className="k">{t.none}</span> : (
        <div className="col" style={{ gap: 10 }}>
          {coupons.map((c) => (
            <div key={c.id} className="row" style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap", borderBottom: "1px solid var(--bd)", paddingBottom: 8 }}>
              <div>
                <b dir="ltr" style={{ letterSpacing: 1 }}>{c.code}</b>
                <span className="k" style={{ marginInlineStart: 8 }}>{c.kind === "PERCENT" ? `-${c.value}%` : `-${c.value}`}</span>
                <span className="k" style={{ marginInlineStart: 8 }}>{t.used}: {c.used_count}{c.max_uses ? ` ${t.of} ${c.max_uses}` : ""}</span>
                <span className={"chip " + (c.active ? "ok" : "wa")} style={{ marginInlineStart: 8 }}>{c.active ? t.on : t.off}</span>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <button className="btn s o" type="button" onClick={() => toggle(c)}>{c.active ? t.disable : t.enable}</button>
                <button className="btn s o" type="button" onClick={() => remove(c.id)}>{t.del}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
