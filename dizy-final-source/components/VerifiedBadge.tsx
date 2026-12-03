"use client";

import { useLang } from "@/components/LangProvider";

// Badge « vendeur vérifié » bien visible (remplace la petite coche bleue).
export function VerifiedBadge({ size = "md" }: { size?: "sm" | "md" }) {
  const { lang } = useLang();
  const label = lang === "ar" ? "بائع موثّق" : "Vendeur vérifié";
  const pad = size === "sm" ? "4px 10px" : "6px 13px";
  const fs = size === "sm" ? 12.5 : 14;
  const ic = size === "sm" ? 15 : 17;
  return (
    <span
      title={label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: "#1d9bf0",
        color: "#fff",
        padding: pad,
        borderRadius: 999,
        fontSize: fs,
        fontWeight: 800,
        whiteSpace: "nowrap",
        lineHeight: 1,
        boxShadow: "0 1px 4px rgba(29,155,240,.4)",
      }}
    >
      <svg viewBox="0 0 24 24" width={ic} height={ic} aria-hidden="true" style={{ display: "block" }}>
        <circle cx="12" cy="12" r="11" fill="rgba(255,255,255,.22)" />
        <path d="M6.8 12.4l3.3 3.3L17.3 8.6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </span>
  );
}
