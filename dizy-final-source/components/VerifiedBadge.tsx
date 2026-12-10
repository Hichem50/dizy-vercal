"use client";

import { useLang } from "@/components/LangProvider";

// Badge « vendeur vérifié » — sceau festonné vert (identité Dizy), texte encre.
export function VerifiedBadge({ size = "md" }: { size?: "sm" | "md" }) {
  const { lang } = useLang();
  const label = lang === "ar" ? "بائع موثّق" : "Vendeur vérifié";
  const ic = size === "sm" ? 18 : 22;
  const fs = size === "sm" ? 12.5 : 13.5;
  return (
    <span
      title={label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        color: "var(--ink)",
        fontSize: fs,
        fontWeight: 700,
        whiteSpace: "nowrap",
        lineHeight: 1,
      }}
    >
      <svg viewBox="0 0 24 24" width={ic} height={ic} aria-hidden="true" style={{ display: "block", flex: "none" }}>
        {/* sceau festonné */}
        <path
          d="M12 1.5l2 1.2 2.3-.4 1.1 2 2 1.1-.4 2.3 1.2 2-1.2 2 .4 2.3-2 1.1-1.1 2-2.3-.4-2 1.2-2-1.2-2.3.4-1.1-2-2-1.1.4-2.3-1.2-2 1.2-2-.4-2.3 2-1.1 1.1-2 2.3.4z"
          fill="var(--pri)"
        />
        {/* coche */}
        <path d="M8.5 12.2l2.3 2.3 4.5-4.7" fill="none" stroke="#F3EEE3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </span>
  );
}
