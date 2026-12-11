"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { routeForRole } from "@/lib/auth/redirect";

const EyeIcon = ({ off }: { off: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {off ? (
      <><path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 10 8 10 8a18 18 0 0 1-2.16 3.19M6.6 6.6A18 18 0 0 0 2 12s3 8 10 8a9 9 0 0 0 5.4-1.6" /><path d="M1 1l22 22" /></>
    ) : (
      <><path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8z" /><circle cx="12" cy="12" r="3" /></>
    )}
  </svg>
);

function msgFor(lang: string, code: string | undefined, serverMsg: string | undefined, fallback: string) {
  const ar = lang === "ar";
  if (code === "SERVER_NOT_CONFIGURED")
    return ar
      ? "الخادم غير مهيّأ: مفاتيح Supabase ناقصة في Vercel. أضف المتغيّرات وأعد النشر."
      : "Serveur non configuré : variables Supabase manquantes sur Vercel.";
  if (code === "EMAIL_NOT_CONFIRMED")
    return ar
      ? "البريد غير مؤكَّد. أكّد الإيميل، أو عطّل «Confirm email» في Supabase للتجربة."
      : "E-mail non confirmé. Confirmez-le ou désactivez « Confirm email » dans Supabase.";
  if (code === "TOO_MANY_ATTEMPTS")
    return ar ? "محاولات كثيرة. حاول بعد بضع دقائق." : "Trop de tentatives. Réessayez dans quelques minutes.";
  if (code === "INVALID_CREDENTIALS") return fallback;
  if (code === "SERVER_ERROR")
    return (ar ? "خطأ في الخادم: " : "Erreur serveur : ") + (serverMsg ?? "");
  return serverMsg || fallback;
}

export default function LoginPage() {
  const { t, lang } = useLang();
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);
  const [show, setShow] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState("");  // e-mail non confirmé, pour proposer le renvoi
  const [resent, setResent] = useState(false);

  async function resend() {
    if (!unconfirmed) return;
    await fetch("/api/auth/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: unconfirmed }) }).catch(() => {});
    setResent(true);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(""); setUnconfirmed(""); setResent(false);
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: f.get("email"), password: f.get("password") }),
      });
      let d: any = null;
      try { d = await res.json(); } catch {}
      if (!res.ok) {
        setBusy(false);
        setErr(msgFor(lang, d?.error, d?.message, t.loginFail));
        if (d?.error === "EMAIL_NOT_CONFIRMED") setUnconfirmed(String(f.get("email") || ""));
        return;
      }
      // Message de confirmation avant la redirection (pas de transition muette).
      setOk(true);
      setTimeout(() => { router.push(routeForRole(d.role)); router.refresh(); }, 1000);
    } catch {
      setBusy(false);
      setErr(lang === "ar" ? "تعذّر الاتصال بالخادم. حاول مجدداً." : "Connexion au serveur impossible. Réessayez.");
    }
  }

  return (
    <>
      <h1>{t.loginTitle}</h1>
      <p className="muted">{t.loginSub}</p>
      <form className="col" onSubmit={onSubmit}>
        <label>{t.email}<input name="email" type="email" required autoComplete="email" /></label>
        <label>{t.password}
          <span className="fld">
            <input name="password" type={show ? "text" : "password"} required autoComplete="current-password" />
            <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label={show ? t.hide : t.show}><EyeIcon off={show} /></button>
          </span>
        </label>
        {err && <p className="err">{err}</p>}
        {ok && <p style={{ color: "var(--ok)", fontWeight: 600, margin: 0 }}>{lang === "ar" ? "تم تسجيل الدخول بنجاح ✓ جارٍ التحويل…" : "Connexion réussie ✓ Redirection…"}</p>}
        {unconfirmed && (
          <button type="button" className="btn o" onClick={resend} disabled={resent}>
            {resent ? (lang === "ar" ? "أُعيد إرسال رابط التأكيد ✓" : "Lien de confirmation renvoyé ✓") : (lang === "ar" ? "إعادة إرسال رابط التأكيد" : "Renvoyer le lien de confirmation")}
          </button>
        )}
        <button className="btn" disabled={busy || ok}>{ok ? (lang === "ar" ? "تم ✓" : "Fait ✓") : busy ? "…" : t.loginTitle}</button>
        <p className="muted">{t.noAccount} <Link href="/register">{t.createLink}</Link></p>
        <p className="muted"><Link href="/forgot">{lang === "ar" ? "نسيت كلمة السرّ؟" : "Mot de passe oublié ?"}</Link></p>
      </form>
    </>
  );
}
