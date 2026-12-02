"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";

export default function ForgotPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      await fetch("/api/auth/reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: f.get("email") }),
      });
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <>
        <h1>{ar ? "تحقّق من بريدك" : "Vérifiez votre e-mail"}</h1>
        <p className="muted">{ar ? "إذا كان هذا البريد مسجّلاً، فقد أرسلنا إليه رابطاً لإعادة تعيين كلمة السرّ." : "Si cet e-mail est enregistré, nous y avons envoyé un lien de réinitialisation."}</p>
        <p className="muted"><Link href="/login">{ar ? "العودة لتسجيل الدخول" : "Retour à la connexion"}</Link></p>
      </>
    );

  return (
    <>
      <h1>{ar ? "نسيت كلمة السرّ" : "Mot de passe oublié"}</h1>
      <p className="muted">{ar ? "أدخل بريدك وسنرسل لك رابط إعادة التعيين." : "Entrez votre e-mail, nous vous enverrons un lien de réinitialisation."}</p>
      <form className="col" onSubmit={onSubmit}>
        <label>{ar ? "البريد الإلكتروني" : "E-mail"}<input name="email" type="email" required autoComplete="email" /></label>
        <button className="btn" disabled={busy}>{busy ? "…" : (ar ? "إرسال الرابط" : "Envoyer le lien")}</button>
        <p className="muted"><Link href="/login">{ar ? "العودة لتسجيل الدخول" : "Retour à la connexion"}</Link></p>
      </form>
    </>
  );
}
