// Squelettes de chargement réutilisables (effet shimmer via la classe .sk).
// Donnent une impression de rapidité : l'utilisateur voit la forme du contenu à venir
// au lieu d'un écran vide ou de « … ».

export function SkeletonList({ rows = 4, head = true }: { rows?: number; head?: boolean }) {
  return (
    <>
      {head ? (
        <>
          <div className="sk sk-l" style={{ width: 170, height: 26, marginBottom: 12 }} />
          <div className="sk sk-l" style={{ width: 260 }} />
        </>
      ) : null}
      <div className="card" style={{ marginTop: head ? 14 : 0 }}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderTop: i ? "1px solid var(--bd)" : "none" }}>
            <div className="sk sk-l" style={{ flex: 1, height: 14 }} />
            <div className="sk sk-l" style={{ width: 70, height: 14 }} />
            <div className="sk" style={{ width: 80, height: 24, borderRadius: 999 }} />
          </div>
        ))}
      </div>
    </>
  );
}

export function SkeletonGrid({ cards = 8, head = true }: { cards?: number; head?: boolean }) {
  return (
    <>
      {head ? <div className="sk sk-l" style={{ width: 170, height: 26, marginBottom: 14 }} /> : null}
      <div className="grid">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="card pc">
            <div className="pcover sk" />
            <div className="sk sk-l" style={{ width: "90%" }} />
            <div className="sk sk-l" style={{ width: "55%" }} />
          </div>
        ))}
      </div>
    </>
  );
}

export function SkeletonForm({ fields = 4 }: { fields?: number }) {
  return (
    <div className="card col">
      <div className="sk sk-l" style={{ width: 140, height: 20 }} />
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="sk" style={{ width: "100%", height: 42, borderRadius: 10 }} />
      ))}
      <div className="sk" style={{ width: 120, height: 40, borderRadius: 999 }} />
    </div>
  );
}
