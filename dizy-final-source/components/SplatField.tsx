"use client";

// Étoiles « sceau » en FOND, dans la marge beige hors du cadre héro ; elles suivent la souris sur la page.
import { useEffect, useRef } from "react";
import { Splat } from "@/components/Splat";

type Star = {
  top?: string; left?: string; right?: string;
  d: number; r: number; size: number; color: string; spikes: number; label?: string;
};

const STARS: Star[] = [
  { left: "1.5vw", top: "66px", d: 50, r: -10, size: 150, color: "var(--yellow)", spikes: 12, label: "دج" },
  { right: "2vw", top: "128px", d: 72, r: 12, size: 120, color: "var(--pinky)", spikes: 10 },
  { left: "3vw", top: "430px", d: 40, r: -8, size: 132, color: "#fff", spikes: 14 },
  { right: "1vw", top: "470px", d: 60, r: 15, size: 150, color: "var(--tint)", spikes: 11 },
  { right: "7vw", top: "300px", d: 95, r: -16, size: 78, color: "var(--yellow)", spikes: 8 },
  { left: "6vw", top: "250px", d: 88, r: 14, size: 70, color: "var(--pinky)", spikes: 9 },
];

export function SplatField() {
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = field.current;
    if (!el) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const px = Math.max(-1, Math.min(1, (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2)));
        const py = Math.max(-1, Math.min(1, (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2)));
        el.style.setProperty("--px", px.toFixed(3));
        el.style.setProperty("--py", py.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={field} className="splat-field" aria-hidden>
      {STARS.map((s, i) => (
        <span
          key={i}
          className="splat-wrap"
          style={{ top: s.top, left: s.left, right: s.right, ["--d" as string]: s.d, ["--r" as string]: s.r }}
        >
          <Splat color={s.color} spikes={s.spikes} size={s.size} label={s.label} />
        </span>
      ))}
    </div>
  );
}
