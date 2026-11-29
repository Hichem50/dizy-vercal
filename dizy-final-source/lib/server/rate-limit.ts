// Limiteur de tentatives en mémoire (anti-force-brute).
// Note : la mémoire est propre à chaque instance serverless et peut être réinitialisée
// lors d'un démarrage à froid — c'est une protection « meilleur effort », pas absolue.

type Entry = { count: number; first: number; lockedUntil: number };
const store = new Map<string, Entry>();

export type RateResult = { allowed: boolean; retryAfter: number };

// Autorise jusqu'à `max` échecs par fenêtre `windowMs`, sinon verrouille `lockMs`.
export function hitLimit(key: string, max = 5, windowMs = 10 * 60_000, lockMs = 10 * 60_000): RateResult {
  const now = Date.now();
  const e = store.get(key);

  if (e && e.lockedUntil > now) {
    return { allowed: false, retryAfter: Math.ceil((e.lockedUntil - now) / 1000) };
  }
  if (!e || now - e.first > windowMs) {
    store.set(key, { count: 1, first: now, lockedUntil: 0 });
    return { allowed: true, retryAfter: 0 };
  }
  e.count += 1;
  if (e.count > max) {
    e.lockedUntil = now + lockMs;
    return { allowed: false, retryAfter: Math.ceil(lockMs / 1000) };
  }
  return { allowed: true, retryAfter: 0 };
}

// Réinitialise le compteur (après une connexion réussie).
export function resetLimit(key: string) {
  store.delete(key);
}

// Nettoyage opportuniste des entrées périmées (évite une croissance mémoire non bornée).
export function sweep(maxAgeMs = 60 * 60_000) {
  const now = Date.now();
  for (const [k, e] of store) {
    if (now - e.first > maxAgeMs && e.lockedUntil < now) store.delete(k);
  }
}
