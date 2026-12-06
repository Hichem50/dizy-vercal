// Logo Dizy = visage mini de la mascotte Dizo (cohérent avec l'identité néo-brutaliste).
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {/* antennes */}
      <line x1="39" y1="24" x2="32" y2="10" stroke="#241403" strokeWidth="6" strokeLinecap="round" />
      <circle cx="31" cy="8" r="5.5" fill="#FFC43D" stroke="#241403" strokeWidth="4" />
      <line x1="61" y1="24" x2="68" y2="10" stroke="#241403" strokeWidth="6" strokeLinecap="round" />
      <circle cx="69" cy="8" r="5.5" fill="#FF90E8" stroke="#241403" strokeWidth="4" />
      {/* corps */}
      <rect x="16" y="22" width="68" height="62" rx="22" fill="#F9561A" stroke="#241403" strokeWidth="7" />
      {/* yeux */}
      <circle cx="40" cy="50" r="11" fill="#fff" stroke="#241403" strokeWidth="4" />
      <circle cx="42" cy="52" r="4.6" fill="#241403" />
      <circle cx="64" cy="50" r="11" fill="#fff" stroke="#241403" strokeWidth="4" />
      <circle cx="66" cy="52" r="4.6" fill="#241403" />
      {/* joues + sourire */}
      <circle cx="28" cy="64" r="4.5" fill="#FF90E8" />
      <circle cx="76" cy="64" r="4.5" fill="#FF90E8" />
      <path d="M40 66 Q52 78 64 66" fill="none" stroke="#241403" strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}
