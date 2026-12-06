"use client";

import { useLang } from "@/components/LangProvider";
import { Logo } from "@/components/Logo";

/** Panneau de valeur à côté du formulaire d'auth (encourage l'inscription). */
export function AuthAside() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const benefits = ar
    ? [
        "دفع محلّي: CCP · BaridiMob · RIP",
        "تسليم فوري وآمن عبر المنصّة",
        "وسيط موثوق يحميك من الاحتيال",
        "لوحة تحكّم وسحب أرباحك بسهولة",
      ]
    : [
        "Paiement local : CCP · BaridiMob · RIP",
        "Livraison instantanée et sécurisée",
        "Tiers de confiance anti-fraude",
        "Tableau de bord et retrait facile",
      ];

  const avatars = ["ن", "م", "س", "ر"];

  return (
    <aside className="auth-aside">
      <div className="auth-aside-in">
        <div className="auth-brand">
          <Logo size={40} />
          <b>Dizy<em>.</em></b>
        </div>

        <h2 className="auth-aside-h">
          {ar ? "بِع منتجاتك الرقمية في الجزائر" : "Vendez vos produits numériques en Algérie"}
        </h2>
        <p className="auth-aside-p">
          {ar
            ? "سوق جزائري للمنتجات الرقمية — دفع محلّي، تسليم فوري، وحماية للطرفين."
            : "La marketplace algérienne des produits numériques — paiement local, livraison instantanée, protection des deux côtés."}
        </p>

        <ul className="auth-ben">
          {benefits.map((b) => (
            <li key={b}>
              <span className="abchk" aria-hidden>
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
              </span>
              {b}
            </li>
          ))}
        </ul>

        <div className="auth-join">
          <div className="auth-ava" aria-hidden>
            {avatars.map((a, i) => (
              <span key={i} className="auth-ava-c" style={{ zIndex: avatars.length - i }}>{a}</span>
            ))}
            <span className="auth-ava-c auth-ava-more" style={{ zIndex: 0 }}>+</span>
          </div>
          <span className="auth-join-t">{ar ? "انضمّ إلى مجتمع ديزي" : "Rejoignez la communauté Dizy"}</span>
        </div>
      </div>
    </aside>
  );
}
