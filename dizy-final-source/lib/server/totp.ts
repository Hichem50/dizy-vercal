// Vérification TOTP (RFC 6238) sans dépendance externe — pour la 2FA admin.
// Les secrets (base32) viennent de la variable d'environnement ADMIN_TOTP_SECRETS
// (un ou deux secrets séparés par une virgule → « deux codes » Google Authenticator).
import crypto from "crypto";

// Décodage base32 (RFC 4648, sans padding, insensible à la casse).
function base32Decode(input: string): Buffer | null {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = input.replace(/=+$/g, "").replace(/\s+/g, "").toUpperCase();
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >>> bits) & 0xff);
    }
  }
  return Buffer.from(out);
}

// Code TOTP à 6 chiffres pour un compteur donné.
function hotp(secret: Buffer, counter: number): string {
  const buf = Buffer.alloc(8);
  // compteur 64 bits big-endian (les 32 bits hauts restent 0 jusqu'en ~2106).
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);
  const hmac = crypto.createHmac("sha1", secret).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const bin =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return (bin % 1_000_000).toString().padStart(6, "0");
}

export function totpSecrets(): string[] {
  return (process.env.ADMIN_TOTP_SECRETS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function totpConfigured(): boolean {
  return totpSecrets().length > 0;
}

// Vrai si `code` correspond à l'un des secrets, avec une fenêtre de ±1 pas (±30 s)
// pour tolérer la dérive d'horloge. Comparaison à temps constant.
export function verifyTotp(code: string, step = 30, digits = 6): boolean {
  const clean = String(code || "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  const counter = Math.floor(Date.now() / 1000 / step);
  for (const secretB32 of totpSecrets()) {
    const secret = base32Decode(secretB32);
    if (!secret || secret.length === 0) continue;
    for (let w = -1; w <= 1; w++) {
      const candidate = hotp(secret, counter + w);
      if (candidate.length === clean.length) {
        try {
          if (crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(clean))) return true;
        } catch {
          /* longueurs différentes : ignore */
        }
      }
    }
  }
  return false;
}

// Génère un secret base32 (160 bits) — utilisé hors ligne pour l'enrôlement.
export function generateSecret(): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bytes = crypto.randomBytes(20);
  let bits = 0, value = 0, out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += alphabet[(value >>> bits) & 31];
    }
  }
  if (bits > 0) out += alphabet[(value << (5 - bits)) & 31];
  return out;
}
