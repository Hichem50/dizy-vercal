"use client";

import { useLang } from "@/components/LangProvider";

const METHODS = ["CCP", "BaridiMob", "RIP", "RedotPay"];

// Méthodes de paiement locales acceptées — libellés clairs (pas de faux logos de marque).
export function PaymentBadges({ label = true }: { label?: boolean }) {
  const { lang } = useLang();
  return (
    <div className="pay">
      {label ? <span className="pay-l">{lang === "ar" ? "طرق الدفع المقبولة:" : "Paiements acceptés :"}</span> : null}
      {METHODS.map((m) => (
        <span className="pay-b" key={m}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
            <path d="M2.5 9.5h19" />
          </svg>
          {m}
        </span>
      ))}
    </div>
  );
}
