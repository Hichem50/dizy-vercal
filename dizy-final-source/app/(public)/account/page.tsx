"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { SkeletonForm } from "@/components/Skeleton";
import { AccountSettings } from "@/components/AccountSettings";
import { IC } from "@/lib/icons";

export default function AccountPage() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const [state, setState] = useState<"loading" | "auth" | "ok">("loading");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("BUYER");

  const [pSaving, setPSaving] = useState(false);
  const [pMsg, setPMsg] = useState("");

  const [cur, setCur] = useState("");
  const [nw, setNw] = useState("");
  const [cf, setCf] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  useEffect(() => {
    let on = true;
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!on) return;
        const u = d?.user;
        if (!u) { setState("auth"); return; }
        setEmail(u.email || "");
        setFullName(u.fullName || "");
        setPhone(u.phone || "");
        setRole(u.role || "BUYER");
        setState("ok");
      })
      .catch(() => { if (on) setState("auth"); });
    return () => { on = false; };
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setPMsg(""); setPSaving(true);
    try {
      const res = await fetch("/api/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName, phone }) });
      const d = await res.json().catch(() => null);
      if (res.ok) setPMsg(ar ? "تم حفظ معلوماتك ✓" : "Informations enregistrées ✓");
      else setPMsg(d?.message || (ar ? "تعذّر الحفظ" : "Échec de l'enregistrement"));
    } finally { setPSaving(false); }
  }

  async function savePw(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(""); setPwErr("");
    if (nw.length < 8) { setPwErr(ar ? "كلمة المرور الجديدة 8 أحرف على الأقل" : "8 caractères minimum"); return; }
    if (nw !== cf) { setPwErr(ar ? "كلمتا المرور غير متطابقتين" : "Les mots de passe ne correspondent pas"); return; }
    setPwSaving(true);
    try {
      const res = await fetch("/api/me/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: cur, newPassword: nw }) });
      const d = await res.json().catch(() => null);
      if (res.ok) { setPwMsg(ar ? "تم تغيير كلمة المرور ✓" : "Mot de passe modifié ✓"); setCur(""); setNw(""); setCf(""); }
      else if (d?.error === "WRONG_CURRENT") setPwErr(ar ? "كلمة المرور الحالية غير صحيحة" : "Mot de passe actuel incorrect");
      else if (d?.error === "WEAK_PASSWORD") setPwErr(ar ? "كلمة المرور ضعيفة (8 أحرف على الأقل)" : "Mot de passe trop faible (8 min)");
      else setPwErr(d?.message || (ar ? "تعذّر التغيير" : "Échec de la modification"));
    } finally { setPwSaving(false); }
  }

  if (state === "loading") return <div className="two"><SkeletonForm fields={3} /><SkeletonForm fields={3} /></div>;
  if (state === "auth")
    return (
      <div className="empty">
        <b>{ar ? "سجّل الدخول لإدارة حسابك" : "Connectez-vous pour gérer votre compte"}</b>
        <Link className="btn" href="/login">{ar ? "تسجيل الدخول" : "Se connecter"}</Link>
      </div>
    );

  return (
    <>
      <div className="acct-hero">
        <span className="acct-hero-av" aria-hidden>{(fullName || email || "?")[0]?.toUpperCase()}</span>
        <div>
          <h1 style={{ margin: 0 }}>{ar ? "حسابي" : "Mon compte"}</h1>
          <p className="k" style={{ margin: "4px 0 0" }}>{ar ? `مرحبًا${fullName ? "، " + fullName : ""}` : `Bonjour${fullName ? ", " + fullName : ""}`}</p>
        </div>
      </div>
      <div className="two">
        <form className="card col" onSubmit={saveProfile}>
          <h2 className="acct-sech"><svg className="i" viewBox="0 0 24 24"><path d={IC.user} /></svg>{ar ? "المعلومات الشخصية" : "Informations personnelles"}</h2>
          <label>{ar ? "الاسم الكامل" : "Nom complet"}<input value={fullName} onChange={(e) => setFullName(e.target.value)} required /></label>
          <label>{ar ? "رقم الهاتف" : "Téléphone"}<input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" /></label>
          <label>{ar ? "البريد الإلكتروني" : "E-mail"}<input value={email} dir="ltr" disabled /></label>
          <span className="k">{ar ? "لا يمكن تغيير البريد حاليًا." : "L'e-mail n'est pas modifiable pour l'instant."}</span>
          {pMsg && <p style={{ color: "var(--ok)", fontWeight: 600, margin: 0 }}>{pMsg}</p>}
          <button className="btn" disabled={pSaving} style={{ justifySelf: "start" }}>{pSaving ? "…" : (ar ? "حفظ" : "Enregistrer")}</button>
        </form>

        <form className="card col" onSubmit={savePw}>
          <h2 className="acct-sech"><svg className="i" viewBox="0 0 24 24"><path d={IC.lock} /></svg>{ar ? "تغيير كلمة المرور" : "Changer le mot de passe"}</h2>
          <label>{ar ? "كلمة المرور الحالية" : "Mot de passe actuel"}<input type={showPw ? "text" : "password"} value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" required /></label>
          <label>{ar ? "كلمة المرور الجديدة" : "Nouveau mot de passe"}<input type={showPw ? "text" : "password"} value={nw} onChange={(e) => setNw(e.target.value)} autoComplete="new-password" required /></label>
          <label>{ar ? "تأكيد كلمة المرور" : "Confirmer le mot de passe"}<input type={showPw ? "text" : "password"} value={cf} onChange={(e) => setCf(e.target.value)} autoComplete="new-password" required /></label>
          <label style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} style={{ width: "auto" }} />{ar ? "إظهار كلمات المرور" : "Afficher les mots de passe"}</label>
          {pwErr && <p className="err" style={{ margin: 0 }}>{pwErr}</p>}
          {pwMsg && <p style={{ color: "var(--ok)", fontWeight: 600, margin: 0 }}>{pwMsg}</p>}
          <button className="btn" disabled={pwSaving} style={{ justifySelf: "start" }}>{pwSaving ? "…" : (ar ? "تغيير" : "Modifier")}</button>
        </form>
      </div>

      <AccountSettings role={role} />
    </>
  );
}
