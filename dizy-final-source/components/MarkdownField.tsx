"use client";

import { useRef, useState } from "react";
import { RichText } from "@/components/RichText";

// Champ de description avec mise en forme légère : barre d'outils (gras/italique/liste)
// + aperçu en direct. Reste un <textarea name=...> pour fonctionner avec FormData.
export function MarkdownField({
  name, defaultValue = "", lang, placeholder,
}: { name: string; defaultValue?: string; lang: "fr" | "ar"; placeholder?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [val, setVal] = useState(defaultValue);
  const ar = lang === "ar";

  function wrap(before: string, after: string, placeholderText: string) {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const sel = el.value.slice(start, end) || placeholderText;
    const next = el.value.slice(0, start) + before + sel + after + el.value.slice(end);
    el.value = next;
    setVal(next);
    el.focus();
    el.selectionStart = start + before.length;
    el.selectionEnd = start + before.length + sel.length;
  }

  function prefixLine(prefix: string) {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const lineStart = el.value.lastIndexOf("\n", start - 1) + 1;
    const next = el.value.slice(0, lineStart) + prefix + el.value.slice(lineStart);
    el.value = next;
    setVal(next);
    el.focus();
  }

  const btn: React.CSSProperties = { padding: "4px 10px", border: "1px solid var(--bd)", borderRadius: 6, background: "#fff", cursor: "pointer", fontSize: 13 };

  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row" style={{ justifyContent: "flex-start", gap: 6 }}>
        <button type="button" style={{ ...btn, fontWeight: 700 }} onClick={() => wrap("**", "**", ar ? "نص عريض" : "gras")}>B</button>
        <button type="button" style={{ ...btn, fontStyle: "italic" }} onClick={() => wrap("*", "*", ar ? "مائل" : "italique")}>I</button>
        <button type="button" style={btn} onClick={() => prefixLine("- ")}>• {ar ? "قائمة" : "Liste"}</button>
        <button type="button" style={btn} onClick={() => wrap("[", "](https://)", ar ? "نص الرابط" : "lien")}>🔗</button>
      </div>
      <textarea
        ref={ref}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={(e) => setVal(e.target.value)}
        style={{ minHeight: 110 }}
      />
      {val.trim() ? (
        <div style={{ border: "1px solid var(--bd)", borderRadius: 8, padding: "8px 12px", background: "var(--bg2,#fafafa)" }}>
          <span className="k" style={{ fontSize: 12, display: "block", marginBottom: 4 }}>{ar ? "معاينة" : "Aperçu"}</span>
          <RichText text={val} />
        </div>
      ) : null}
    </div>
  );
}
