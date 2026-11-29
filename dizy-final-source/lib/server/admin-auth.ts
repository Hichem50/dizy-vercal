// Accès admin séparé : une page admin protégée par un mot de passe dédié
// (variable d'environnement ADMIN_PASSWORD), indépendant des comptes utilisateurs.
//
// Durcissement :
//  - comparaison du mot de passe à temps constant (anti-timing-attack) ;
//  - cookie = jeton de session SIGNÉ (HMAC) avec horodatage + expiration,
//    et non un simple hachage statique du mot de passe (non rejouable/forgeable) ;
//  - le secret de signature dérive du mot de passe : le changer invalide les sessions.
import { cookies } from "next/headers";
import crypto from "crypto";

export const ADMIN_COOKIE = "dizy_admin";
const TTL_MS = 8 * 60 * 60 * 1000; // 8 heures

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

// Clé de signature dérivée du mot de passe admin (jamais exposée au client).
function sessionSecret(): Buffer {
  const pw = process.env.ADMIN_PASSWORD || "";
  const extra = process.env.ADMIN_SESSION_SECRET || "";
  return crypto.createHash("sha256").update("dizy-admin-session::" + pw + "::" + extra).digest();
}

// Comparaison à temps constant (évite de révéler le mot de passe par le temps de réponse).
function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function checkAdminPassword(password: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  return safeEqual(password, pw);
}

// Crée un jeton de session signé : `v1.<issuedAt>.<hmac>`.
export function createSessionToken(): string {
  const issued = Date.now().toString();
  const sig = crypto.createHmac("sha256", sessionSecret()).update(issued).digest("hex");
  return `v1.${issued}.${sig}`;
}

function verifySessionToken(tok: string | undefined): boolean {
  if (!tok) return false;
  const parts = tok.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const [, issued, sig] = parts;
  const issuedMs = Number(issued);
  if (!Number.isFinite(issuedMs) || Date.now() - issuedMs > TTL_MS) return false;
  const expected = crypto.createHmac("sha256", sessionSecret()).update(issued).digest("hex");
  if (expected.length !== sig.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}

// Vérifie le cookie de session admin posé après connexion.
export function isAdmin(): boolean {
  if (!process.env.ADMIN_PASSWORD) return false;
  return verifySessionToken(cookies().get(ADMIN_COOKIE)?.value);
}
