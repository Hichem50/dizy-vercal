export function HeroArt() {
  return (
    <svg className="hs" viewBox="0 0 440 340" aria-hidden="true">
      <defs>
        <linearGradient id="hgA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7a3c" />
          <stop offset="1" stopColor="#fb5e12" />
        </linearGradient>
        <linearGradient id="hgB" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2ea" />
          <stop offset="1" stopColor="#ffd9c2" />
        </linearGradient>
      </defs>

      {/* ombre au sol */}
      <ellipse cx="220" cy="314" rx="170" ry="15" fill="#15173a" opacity=".09" />

      {/* carte arrière gauche (inclinée) */}
      <g transform="rotate(-10 120 180)">
        <rect x="46" y="96" width="150" height="200" rx="18" fill="#15173a" />
        <rect x="64" y="114" width="114" height="78" rx="11" fill="#3a4152" />
        <path d="M82 170l24-30 17 19 13-13 26 22z" fill="#ff7a3c" opacity=".85" />
        <circle cx="152" cy="140" r="11" fill="#ffd9c2" opacity=".5" />
        <rect x="64" y="206" width="90" height="10" rx="5" fill="#4a5368" />
        <rect x="64" y="256" width="52" height="18" rx="9" fill="#fb5e12" />
      </g>

      {/* carte arrière droite (inclinée) */}
      <g transform="rotate(9 320 176)">
        <rect x="248" y="82" width="150" height="200" rx="18" fill="#fff" stroke="#ECEDF1" strokeWidth="2" />
        <rect x="266" y="100" width="114" height="78" rx="11" fill="url(#hgB)" />
        <text x="323" y="152" textAnchor="middle" fontFamily="Noto Sans Arabic,Inter,sans-serif" fontSize="36" fontWeight="800" fill="#c7430a">Aa</text>
        <rect x="266" y="192" width="90" height="10" rx="5" fill="#ECEDF1" />
        <rect x="266" y="242" width="52" height="18" rx="9" fill="#15173a" />
      </g>

      {/* carte principale (au centre) */}
      <g>
        <rect x="150" y="54" width="162" height="224" rx="22" fill="url(#hgA)" />
        <rect x="150" y="54" width="162" height="7" rx="3.5" fill="#ffb088" />
        {/* aperçu produit */}
        <rect x="170" y="76" width="122" height="92" rx="14" fill="#fff" />
        <path d="M214 98h26l14 14v38h-40z" fill="#fff2ea" stroke="#fb5e12" strokeWidth="4" strokeLinejoin="round" />
        <path d="M240 98v14h14" fill="none" stroke="#fb5e12" strokeWidth="4" strokeLinejoin="round" />
        <rect x="186" y="150" width="60" height="6" rx="3" fill="#ffd9c2" />
        {/* titre + prix */}
        <rect x="170" y="184" width="104" height="12" rx="6" fill="#15173a" />
        <rect x="170" y="206" width="70" height="9" rx="4.5" fill="#fff" opacity=".7" />
        {/* badge prix */}
        <rect x="170" y="230" width="66" height="26" rx="13" fill="#15173a" />
        <text x="203" y="248" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="13" fontWeight="800" fill="#fff">1 500 DA</text>
        {/* bouton télécharger */}
        <circle cx="284" cy="243" r="20" fill="#fff" />
        <path d="M284 233v18M276 243l8 8 8-8" stroke="#fb5e12" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* puce « vendeur vérifié » flottante */}
      <g transform="translate(96 60)">
        <rect x="0" y="0" width="112" height="34" rx="17" fill="#fff" stroke="#e7e9ee" strokeWidth="1.5" />
        <circle cx="21" cy="17" r="11" fill="#1d9bf0" />
        <path d="M16 17l3.4 3.4L26 14" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="40" y="9" width="58" height="7" rx="3.5" fill="#15173a" />
        <rect x="40" y="21" width="40" height="6" rx="3" fill="#c9ccd4" />
      </g>

      {/* puce note (étoiles) flottante */}
      <g transform="translate(276 286)">
        <rect x="0" y="0" width="98" height="32" rx="16" fill="#fff" stroke="#e7e9ee" strokeWidth="1.5" />
        <path d="M16 8l2.3 4.6 5.1.7-3.7 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.7-3.6 5.1-.7z" fill="#f5a623" />
        <text x="58" y="21" textAnchor="middle" fontFamily="Inter,sans-serif" fontSize="13" fontWeight="800" fill="#15173a">4.8</text>
      </g>
    </svg>
  );
}
