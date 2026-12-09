// Étoile « sceau » dentelée de l'identité Dizy — bords ondulés, bordure encre, ombre dure.
import type { CSSProperties } from "react";

function burst(spikes: number, outer: number, inner: number) {
  const cx = 50, cy = 50, pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / spikes) * i - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(" ");
}

export function Splat({
  color = "var(--yellow)",
  spikes = 12,
  outer = 48,
  inner = 34,
  size = 72,
  label,
  className = "",
  style,
}: {
  color?: string;
  spikes?: number;
  outer?: number;
  inner?: number;
  size?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={"splat " + className}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      style={style}
      aria-hidden
    >
      <polygon
        points={burst(spikes, outer, inner)}
        fill={color}
        stroke="var(--ink)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {label ? (
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="20"
          fontWeight="900"
          fill="var(--ink)"
        >
          {label}
        </text>
      ) : null}
    </svg>
  );
}
