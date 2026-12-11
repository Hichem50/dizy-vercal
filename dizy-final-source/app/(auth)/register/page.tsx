"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { routeForRole } from "@/lib/auth/redirect";

function msgFor(lang: string, code: string | undefined, serverMsg: string | undefined, fallback: string) {
  const ar = lang === "ar";
  if (code === "SERVER_NOT_CONFIGURED")
    return ar
      ? "الخادم غير مهيّأ: مفاتيح Supabase ناقصة في Vercel. أضف المتغيّرات وأعد النشر."
      : "Serveur non configuré : variables Supabase manquantes sur Vercel.";
  if (code === "DB_WRITE_FAILED")
    return (ar ? "فشل الحفظ في قاعدة البيانات: " : "Échec d'écriture en base : ") + (serverMsg ?? "");
  if (code === "TOO_MANY_ATTEMPTS")
    return ar ? "محاولات تسجيل كثيرة من هذه الشبكة. حاول لاحقاً." : "Trop d'inscriptions depuis ce réseau. Réessayez plus tard.";
  if (code === "SIGNUP_FAILED")
    return (ar ? "تعذّر إنشاء الحساب: " : "Création impossible : ") + (serverMsg ?? fallback);
  if (code === "SERVER_ERROR")
    return (ar ? "خطأ في الخادم: " : "Erreur serveur : ") + (serverMsg ?? "");
  return serverMsg ? `${fallback} (${serverMsg})` : fallback;
}

// Robustesse du mot de passe : 0 (vide) → 3 (fort). Purement indicatif, aucune règle imposée au-delà de minLength=8.
function pwScore(p: string): number {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12 || (/[0-9]/.test(p) && /[A-Za-z]/.test(p))) s++;
  if (/[^A-Za-z0-9]/.test(p) && p.length >= 10) s++;
  return Math.min(3, s);
}

const EyeIcon = ({ off }: { off: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {off ? (
      <><path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 10 8 10 8a18 18 0 0 1-2.16 3.19M6.6 6.6A18 18 0 0 0 2 12s3 8 10 8a9 9 0 0 0 5.4-1.6" /><path d="M1 1l22 22" /></>
    ) : (
      <><path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8z" /><circle cx="12" cy="12" r="3" /></>
    )}
  </svg>
);

export default function RegisterPage() {
  const { t, lang } = useLang();
  const router = useRouter();
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");  // compte créé, en attente de confirmation
  const [resent, setResent] = useState(false);
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const ar = lang === "ar";
  const score = pwScore(pw);
  const pwLabel = ["", ar ? "ضعيفة" : "faible", ar ? "متوسّطة" : "moyenne", ar ? "قويّة" : "forte"][score];

  async function resend() {
    if (!pendingEmail) return;
    await fetch("/api/auth/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: pendingEmail }) }).catch(() => {});
    setResent(true);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: f.get("fullName"),
          email: f.get("email"),
          password: f.get("password"),
          phone: f.get("phone"),
          accountType: f.get("accountType"),
        }),
      });
      let d: any = null;
      try { d = await res.json(); } catch {}
      setBusy(false);
      if (!res.ok) {
        setErr(msgFor(lang, d?.error, d?.message, t.regFail));
        return;
      }
      if (d.needsEmailConfirmation) { setPendingEmail(String(f.get("email") || "")); return; }
      router.push(routeForRole(d.role));
      router.refresh();
    } catch {
      setBusy(false);
      setErr(lang === "ar" ? "تعذّر الاتصال بالخادم. حاول مجدداً." : "Connexion au serveur impossible. Réessayez.");
    }
  }

  if (pendingEmail)
    return (
      <>
        <h1>{lang === "ar" ? "تحقّق من بريدك" : "Vérifiez votre e-mail"}</h1>
        <p className="muted">{lang === "ar"
          ? `أرسلنا رابط تأكيد إلى ${pendingEmail}. افتحه لتفعيل حسابك، ثم سجّل الدخول.`
          : `Un lien de confirmation a été envoyé à ${pendingEmail}. Ouvrez-le pour activer votre compte, puis connectez-vous.`}</p>
        <div className="col">
          <button className="btn o" onClick={resend} disabled={resent}>{resent ? (lang === "ar" ? "أُعيد الإرسال ✓" : "Renvoyé ✓") : (lang === "ar" ? "إعادة إرسال الرابط" : "Renvoyer le lien")}</button>
          <p className="muted"><Link href="/login">{lang === "ar" ? "الذهاب لتسجيل الدخول" : "Aller à la connexion"}</Link></p>
        </div>
      </>
    );

  return (
    <>
      <h1>{t.regTitle}</h1>
      <form className="col" onSubmit={onSubmit}>
        <fieldset className="rdo">
          <legend className="muted" style={{ marginBottom: 6 }}>{t.accountType}</legend>
          <label><input type="radio" name="accountType" value="seller" defaultChecked /><span><b>{t.seller}</b><small>{t.sellerHint}</small></span></label>
          <label><input type="radio" name="accountType" value="buyer" /><span><b>{t.buyer}</b><small>{t.buyerHint}</small></span></label>
        </fieldset>
        <label>{t.fullName}<input name="fullName" required autoComplete="name" /></label>
        <label>{t.email}<input name="email" type="email" required autoComplete="email" /></label>
        <label>{t.phone}<input name="phone" inputMode="tel" autoComplete="tel" /></label>
        <label>{t.password}
          <span className="fld">
            <input name="password" type={show ? "text" : "password"} minLength={8} required autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
            <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label={show ? t.hide : t.show}><EyeIcon off={show} /></button>
          </span>
          {pw ? (
            <>
              <span className={"pwbar s" + score}><i /><i /><i /></span>
              <span className={"pwhint s" + score}>{ar ? "قوّة كلمة السرّ: " : "Robustesse : "}<b>{pwLabel}</b>{score < 2 ? (ar ? " — استعمل 8 أحرف فأكثر مع أرقام" : " — 8+ caractères avec chiffres") : ""}</span>
            </>
          ) : null}
        </label>
        {err && <p className="err">{err}</p>}
        {msg && <p className="ok">{msg}</p>}
        <p className="auth-consent">
          {ar ? "بإنشائك حسابًا فأنت توافق على " : "En créant un compte, vous acceptez les "}
          <Link href="/terms">{ar ? "الشروط" : "Conditions"}</Link>
          {ar ? " و" : " et la "}
          <Link href="/privacy">{ar ? "سياسة الخصوصيّة" : "Politique de confidentialité"}</Link>.
        </p>
        <button className="btn" disabled={busy}>{busy ? "…" : t.createBtn}</button>
        <ul className="auth-reassure">
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>{ar ? "مجّانيّ تمامًا" : "100 % gratuit"}</li>
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>{ar ? "بدون بطاقة بنكيّة" : "Sans carte bancaire"}</li>
          <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>{ar ? "متجرك في دقائق" : "Boutique en minutes"}</li>
        </ul>
        <p className="muted">{t.haveAccount} <Link href="/login">{t.loginTitle}</Link></p>
      </form>
    </>
  );
}
