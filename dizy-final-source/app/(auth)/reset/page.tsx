"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/LangProvider";
import { createClient } from "@/lib/supabase/client";

export default function ResetPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const [ready, setReady] = useState(false);   // une session de récupération est-elle active ?
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    // Le client détecte le jeton de récupération dans l'URL et ouvre une session temporaire.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password") || "");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) { setErr(ar ? "تعذّر تغيير كلمة السرّ. قد يكون الرابط منتهياً." : "Échec. Le lien est peut-être expiré."); return; }
      setDone(true);
      setTimeout(() => router.push("/login"), 1800);
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return <><h1>{ar ? "تم تغيير كلمة السرّ" : "Mot de passe modifié"}</h1><p className="muted">{ar ? "جارٍ تحويلك لتسجيل الدخول…" : "Redirection vers la connexion…"}</p></>;

  return (
    <>
      <h1>{ar ? "كلمة سرّ جديدة" : "Nouveau mot de passe"}</h1>
      {!ready ? (
        <p className="muted">{ar ? "افتح هذه الصفحة من رابط الاستعادة في بريدك. إن لم يعمل، اطلب رابطاً جديداً." : "Ouvrez cette page depuis le lien reçu par e-mail. Sinon, demandez un nouveau lien."}</p>
      ) : (
        <form className="col" onSubmit={onSubmit}>
          <label>{ar ? "كلمة السرّ الجديدة" : "Nouveau mot de passe"}<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
          {err && <p className="err">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? "…" : (ar ? "حفظ" : "Enregistrer")}</button>
        </form>
      )}
      <p className="muted"><Link href="/forgot">{ar ? "طلب رابط جديد" : "Demander un nouveau lien"}</Link> · <Link href="/login">{ar ? "تسجيل الدخول" : "Connexion"}</Link></p>
    </>
  );
}
