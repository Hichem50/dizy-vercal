// Dizo — la mascotte de Dizy (SVG). Défs partagées + personnage animé + mini-instances.
import type { CSSProperties } from "react";

/** Définition du symbole (à rendre une seule fois par page). */
export function DizoDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <symbol id="dizo" viewBox="0 0 240 262">
        <line x1="96" y1="62" x2="84" y2="30" stroke="#241403" strokeWidth="7" strokeLinecap="round" />
        <circle cx="83" cy="27" r="9" fill="#FFC43D" stroke="#241403" strokeWidth="5" />
        <line x1="148" y1="62" x2="160" y2="30" stroke="#241403" strokeWidth="7" strokeLinecap="round" />
        <circle cx="161" cy="27" r="9" fill="#FF90E8" stroke="#241403" strokeWidth="5" />
        <rect x="82" y="196" width="26" height="32" rx="12" fill="#241403" />
        <rect x="132" y="196" width="26" height="32" rx="12" fill="#241403" />
        <path d="M48 128 Q24 138 28 160" fill="none" stroke="#241403" strokeWidth="10" strokeLinecap="round" />
        <circle cx="28" cy="162" r="11" fill="#F9561A" stroke="#241403" strokeWidth="6" />
        <rect x="44" y="58" width="152" height="142" rx="50" fill="#F9561A" stroke="#241403" strokeWidth="7" />
        <path d="M192 126 Q220 116 220 88" fill="none" stroke="#241403" strokeWidth="10" strokeLinecap="round" />
        <circle cx="220" cy="86" r="12" fill="#F9561A" stroke="#241403" strokeWidth="6" />
        <circle cx="96" cy="112" r="30" fill="#fff" stroke="#241403" strokeWidth="5" />
        <circle cx="100" cy="114" r="16" fill="#241403" />
        <path d="M100 107 v12 M94 114 l6 6 6-6 M93 125 h14" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="150" cy="112" r="30" fill="#fff" stroke="#241403" strokeWidth="5" />
        <circle cx="150" cy="114" r="16" fill="#FFC43D" stroke="#241403" strokeWidth="3" />
        <text x="150" y="119" textAnchor="middle" fontFamily="Tajawal,sans-serif" fontWeight="900" fontSize="13" fill="#241403">دج</text>
        <circle cx="64" cy="150" r="9" fill="#FF90E8" />
        <circle cx="182" cy="150" r="9" fill="#FF90E8" />
        <path d="M104 156 Q123 178 142 156" fill="none" stroke="#241403" strokeWidth="6" strokeLinecap="round" />
      </symbol>
    </svg>
  );
}

/** Le personnage animé (saut, main qui salue, clignement, antennes). */
export function Dizo({ size = 220, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg className="dizo" viewBox="0 0 240 262" aria-hidden="true"
      style={{ width: size, height: "auto", filter: "drop-shadow(7px 7px 0 var(--ink))", ...style }}>
      <g className="m-body">
        <g className="m-ant">
          <line x1="96" y1="62" x2="84" y2="30" stroke="#241403" strokeWidth="7" strokeLinecap="round" />
          <circle cx="83" cy="27" r="9" fill="#FFC43D" stroke="#241403" strokeWidth="5" />
          <line x1="148" y1="62" x2="160" y2="30" stroke="#241403" strokeWidth="7" strokeLinecap="round" />
          <circle cx="161" cy="27" r="9" fill="#FF90E8" stroke="#241403" strokeWidth="5" />
        </g>
        <rect x="82" y="196" width="26" height="32" rx="12" fill="#241403" />
        <rect x="132" y="196" width="26" height="32" rx="12" fill="#241403" />
        <path d="M48 128 Q24 138 28 160" fill="none" stroke="#241403" strokeWidth="10" strokeLinecap="round" />
        <circle cx="28" cy="162" r="11" fill="#F9561A" stroke="#241403" strokeWidth="6" />
        <rect x="44" y="58" width="152" height="142" rx="50" fill="#F9561A" stroke="#241403" strokeWidth="7" />
        <g className="m-arm">
          <path d="M192 126 Q220 116 220 88" fill="none" stroke="#241403" strokeWidth="10" strokeLinecap="round" />
          <circle cx="220" cy="86" r="12" fill="#F9561A" stroke="#241403" strokeWidth="6" />
        </g>
        <circle cx="96" cy="112" r="30" fill="#fff" stroke="#241403" strokeWidth="5" />
        <circle cx="100" cy="114" r="16" fill="#241403" />
        <path d="M100 107 v12 M94 114 l6 6 6-6 M93 125 h14" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="150" cy="112" r="30" fill="#fff" stroke="#241403" strokeWidth="5" />
        <circle cx="150" cy="114" r="16" fill="#FFC43D" stroke="#241403" strokeWidth="3" />
        <text x="150" y="119" textAnchor="middle" fontFamily="Tajawal,sans-serif" fontWeight="900" fontSize="13" fill="#241403">دج</text>
        <circle className="m-lid" cx="96" cy="112" r="31" fill="#F9561A" />
        <circle className="m-lid" cx="150" cy="112" r="31" fill="#F9561A" />
        <circle cx="64" cy="150" r="9" fill="#FF90E8" />
        <circle cx="182" cy="150" r="9" fill="#FF90E8" />
        <path d="M104 156 Q123 178 142 156" fill="none" stroke="#241403" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Mini-instance du personnage (via <use>), avec une classe d'animation. */
export function DizoMini({ motion }: { motion: string }) {
  return (
    <svg className={"mini " + motion} viewBox="0 0 240 262" aria-hidden="true">
      <use href="#dizo" />
    </svg>
  );
}
