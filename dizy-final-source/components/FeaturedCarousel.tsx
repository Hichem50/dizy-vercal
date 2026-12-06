"use client";

import { useRef } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useLang } from "@/components/LangProvider";

const IDS = ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"];

export function FeaturedCarousel() {
  const { lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);

  const scroll = (next: boolean) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const amount = el.clientWidth * 0.85;
    el.scrollBy({ left: (next ? 1 : -1) * amount * (rtl ? -1 : 1), behavior: "smooth" });
  };

  return (
    <div className="caro">
      <button type="button" className="caro-nav prev" aria-label={lang === "ar" ? "السابق" : "Précédent"} onClick={() => scroll(false)}>
        <svg className="i" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
      </button>
      <div className="caro-track" ref={ref}>
        {IDS.map((id) => (
          <div className="caro-item" key={id}><ProductCard id={id} /></div>
        ))}
      </div>
      <button type="button" className="caro-nav next" aria-label={lang === "ar" ? "التالي" : "Suivant"} onClick={() => scroll(true)}>
        <svg className="i" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
      </button>
    </div>
  );
}
