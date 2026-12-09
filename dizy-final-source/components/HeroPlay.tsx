"use client";

// Scène héro interactive : Dizo et les étoiles suivent le pointeur / le toucher.
import { useRef } from "react";
import { Dizo } from "@/components/Dizo";
import { Splat } from "@/components/Splat";

type Star = { top?: string; left?: string; right?: string; bottom?: string; d: number; r: number; size: number; color: string; spikes: number; label?: string };

const STARS: Star[] = [
  { top: "2%", right: "6%", d: 26, r: -12, size: 64, color: "var(--yellow)", spikes: 12, label: "دج" },
  { top: "14%", left: "0%", d: 40, r: 10, size: 46, color: "var(--pinky)", spikes: 10 },
  { bottom: "8%", left: "6%", d: 32, r: -8, size: 56, color: "#fff", spikes: 14 },
  { bottom: "16%", right: "2%", d: 46, r: 16, size: 40, color: "var(--tint)", spikes: 11 },
  { top: "46%", right: "-2%", d: 20, r: -18, size: 34, color: "var(--yellow)", spikes: 8 },
];

export function HeroPlay() {
  const stage = useRef<HTMLDivElement>(null);

  function move(cx: number, cy: number) {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = Math.max(-1, Math.min(1, (cx - (r.left + r.width / 2)) / (r.width / 2)));
    const py = Math.max(-1, Math.min(1, (cy - (r.top + r.height / 2)) / (r.height / 2)));
    el.style.setProperty("--px", px.toFixed(3));
    el.style.setProperty("--py", py.toFixed(3));
  }
  function reset() {
    const el = stage.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  }

  return (
    <div
      ref={stage}
      className="hero-play"
      onPointerMove={(e) => move(e.clientX, e.clientY)}
      onPointerLeave={reset}
      onTouchMove={(e) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }}
      onTouchEnd={reset}
    >
      {STARS.map((s, i) => (
        <span
          key={i}
          className="splat-wrap"
          style={{ top: s.top, left: s.left, right: s.right, bottom: s.bottom, ["--d" as string]: s.d, ["--r" as string]: s.r }}
        >
          <Splat color={s.color} spikes={s.spikes} size={s.size} label={s.label} />
        </span>
      ))}
      <div className="hp-dizo">
        <Dizo size={210} />
      </div>
      <span className="hp-hint" aria-hidden>↯</span>
    </div>
  );
}
