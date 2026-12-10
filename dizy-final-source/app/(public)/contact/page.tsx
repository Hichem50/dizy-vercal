"use client";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";

export default function ContactPage() {
  const { t, lang } = useLang();
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    const res = await fetch("/api/contact", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: f.get("n"), email: f.get("e"), message: f.get("m") }),
    });
    setBusy(false);
    if (res.ok) { setSent(true); form.reset(); }
    else setErr(lang === "ar" ? "تعذّر الإرسال، تحقّق من البيانات وحاول مجدّدًا." : "Échec de l'envoi, vérifiez vos informations.");
  }

  return (
    <>
      <h1>{t.contactTitle}</h1>
      <form className="card col" style={{ maxWidth: 640 }} onSubmit={submit}>
        <label>{t.fullName}<input name="n" required /></label>
        <label>{t.email}<input name="e" type="email" required /></label>
        <label>{t.msg}<textarea name="m" required style={{ minHeight: 110 }} /></label>
        {sent && <p className="ok">{t.sent}</p>}
        {err && <p className="err">{err}</p>}
        <button className="btn" type="submit" disabled={busy} style={{ justifySelf: "start" }}>{busy ? "…" : t.send}</button>
      </form>
    </>
  );
}
