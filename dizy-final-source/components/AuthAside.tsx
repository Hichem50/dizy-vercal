"use client";

import { useLang } from "@/components/LangProvider";
import { Dizo } from "@/components/Dizo";

/** Panneau latéral des pages d'auth — identité « Gumroad orange » + mascotte Dizo. */
export function AuthAside() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const benefits = ar
    ? [
        "متجرك يفتح في دقائق",
        "تسليم فوري وآمن للملفّات",
        "وسيط موثوق يحمي الطرفين",
        "لوحة تحكّم وسحب أرباحك بسهولة",
      ]
    : [
        "Votre boutique en quelques minutes",
        "Livraison de fichiers instantanée et sûre",
        "Tiers de confiance pour les deux côtés",
        "Tableau de bord et retrait facile",
      ];

  return (
    <aside className="auth-aside">
      <div className="auth-aside-in">
        <div className="auth-brand"><b>Dizy<em>.</em></b></div>
        <div className="auth-dizo"><Dizo size={134} /></div>
        <h2 className="auth-aside-h">
          {ar ? "كل ما هو رقمي، في مكان واحد." : "Tout le numérique, au même endroit."}
        </h2>
        <p className="auth-aside-p">
          {ar
            ? "انضمّ إلى سوق المبدعين — بِع منتجاتك أو اشترِ ما تحتاج، بتجربة بسيطة وآمنة."
            : "Rejoignez la marketplace des créateurs — vendez ou achetez, simplement et en sécurité."}
        </p>
        <ul className="auth-ben">
          {benefits.map((b) => (
            <li key={b}>
              <span className="abchk" aria-hidden>
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
