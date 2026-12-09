"use client";

// Bandeau de consentement cookies — identité Dizy, bilingue, choix mémorisé, aucun suivi avant accord.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { Dizo } from "@/components/Dizo";

const KEY = "dizy_consent";

export function CookieConsent() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      /* localStorage indisponible : on n'affiche rien plutôt que de bloquer */
    }
  }, []);

  function choose(v: "accepted" | "declined") {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* ignore */
    }
    setShow(false);
    // Aucune analytics n'est déclenchée ici. Un futur script de suivi devra lire
    // localStorage[KEY] === "accepted" avant de se charger.
  }

  if (!show) return null;

  return (
    <div className="cookie" role="dialog" aria-label={ar ? "إشعار الكوكيز" : "Avis cookies"}>
      <div className="cookie-ic" aria-hidden><Dizo size={56} /></div>
      <div className="cookie-tx">
        <b>{ar ? "نحترم خصوصيتك" : "On respecte ta vie privée"}</b>
        <p>
          {ar ? (
            <>نستعمل كوكيز ضرورية لعمل الموقع، وأخرى اختيارية للتحليلات. اختر ما يناسبك — ولن نُشغّل أيّ تتبّع قبل موافقتك. </>
          ) : (
            <>Nous utilisons des cookies essentiels, et d'autres optionnels pour les statistiques. À toi de choisir — aucun suivi avant ton accord. </>
          )}
          <Link href="/privacy">{ar ? "سياسة الخصوصية" : "Politique de confidentialité"}</Link>
        </p>
      </div>
      <div className="cookie-act">
        <button type="button" className="btn o" onClick={() => choose("declined")}>
          {ar ? "أرفض" : "Refuser"}
        </button>
        <button type="button" className="btn" onClick={() => choose("accepted")}>
          {ar ? "أوافق" : "Accepter"}
        </button>
      </div>
    </div>
  );
}
