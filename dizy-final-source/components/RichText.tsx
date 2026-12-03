"use client";

// Rendu sûr d'un texte formaté « markdown léger » : **gras**, *italique*,
// listes « - », liens [texte](https://…), et sauts de ligne.
// On échappe tout le HTML d'abord, puis on n'injecte que nos propres balises → pas de XSS.

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function inline(s: string): string {
  let h = escapeHtml(s);
  // Liens : seulement http(s).
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    (_m, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
  h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  h = h.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return h;
}

export function toSafeHtml(src: string): string {
  const lines = String(src || "").split(/\r?\n/);
  const out: string[] = [];
  let inList = false;
  for (const line of lines) {
    const t = line.trim();
    if (/^[-*]\s+/.test(t)) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${inline(t.replace(/^[-*]\s+/, ""))}</li>`);
    } else {
      if (inList) { out.push("</ul>"); inList = false; }
      if (t) out.push(`<p>${inline(t)}</p>`);
    }
  }
  if (inList) out.push("</ul>");
  return out.join("");
}

export function RichText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  return <div className={"richtext " + (className || "")} dangerouslySetInnerHTML={{ __html: toSafeHtml(text) }} />;
}
