// Marque Dizy — « étiquette de prix » tenant « د », suspendue par un fil.
// Elle se balance doucement, comme sous une brise légère (voir globals.css).
export function Logo({ size = 34, still = false }: { size?: number; still?: boolean }) {
  return (
    <svg
      className={"logo" + (still ? " logo-still" : "")}
      width={size} height={size * 140 / 128} viewBox="0 -12 128 140" aria-hidden="true"
    >
      {/* fil */}
      <path d="M94 -12 Q 90 12 94 34" stroke="#15120C" strokeWidth="2.3" fill="none" strokeLinecap="round" />
      {/* corps de l'étiquette */}
      <path
        fill="#35573B"
        d="M66 14 H100 a14 14 0 0 1 14 14 V62 a14 14 0 0 1 -4.1 9.9 L72.9 108.9 a12 12 0 0 1 -17 0 L19.1 72.1 a12 12 0 0 1 0 -17 L56.1 18.1 A14 14 0 0 1 66 14 Z"
      />
      {/* œillet + nœud du fil */}
      <circle cx="94" cy="34" r="8" fill="#F3EEE3" />
      <circle cx="94" cy="34" r="3.4" fill="#15120C" />
      {/* lettre د */}
      <text
        x="60" y="84" textAnchor="middle"
        fontFamily="'Reem Kufi', sans-serif" fontSize="52" fontWeight="700"
        fill="#F3EEE3"
      >د</text>
    </svg>
  );
}
