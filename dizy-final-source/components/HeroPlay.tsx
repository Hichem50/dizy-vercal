"use client";

// Dizo dans le héro : incline et suit le pointeur / le toucher (les étoiles vivent en fond, hors cadre).
import { useRef } from "react";
import { Dizo } from "@/components/Dizo";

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
    stage.current?.style.setProperty("--px", "0");
    stage.current?.style.setProperty("--py", "0");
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
      <div className="hp-dizo">
        <Dizo size={210} />
      </div>
    </div>
  );
}
