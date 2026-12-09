// Marque Dizy — monogramme « د » (sans mascotte), identité éditoriale verte.
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="6" width="88" height="88" rx="22" fill="#35573B" />
      <text
        x="50" y="54"
        textAnchor="middle" dominantBaseline="central"
        fontFamily="'Reem Kufi', sans-serif" fontSize="58" fontWeight="700"
        fill="#F3EEE3"
      >د</text>
    </svg>
  );
}
