// Codes de secours admin (fallback si le téléphone TOTP est perdu).
// Stockés HACHÉS (SHA-256) dans Supabase ; chaque code est à usage unique.
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

function hashCode(code: string): string {
  const clean = String(code || "").replace(/\s|-/g, "").toUpperCase();
  return crypto.createHash("sha256").update("dizy-backup::" + clean).digest("hex");
}

// Consomme un code de secours : renvoie true s'il existait et n'était pas déjà utilisé.
// L'update conditionnel (used_at is null) empêche toute réutilisation / course.
export async function consumeBackupCode(code: string): Promise<boolean> {
  const clean = String(code || "").replace(/\s|-/g, "").toUpperCase();
  if (clean.length < 8) return false;
  const h = hashCode(clean);
  try {
    const sb = createAdminClient();
    const { data, error } = await sb
      .from("admin_backup_codes")
      .update({ used_at: new Date().toISOString() })
      .eq("code_hash", h)
      .is("used_at", null)
      .select("code_hash");
    if (error) return false;
    return Array.isArray(data) && data.length === 1;
  } catch {
    return false;
  }
}

// Génère N codes lisibles + leurs hachages (pour semer la table une seule fois).
export function generateBackupCodes(n = 10): { codes: string[]; hashes: string[] } {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans I,O,0,1
  const codes: string[] = [];
  for (let i = 0; i < n; i++) {
    let c = "";
    for (let k = 0; k < 10; k++) c += alphabet[crypto.randomInt(alphabet.length)];
    codes.push(c.slice(0, 5) + "-" + c.slice(5));
  }
  return { codes, hashes: codes.map(hashCode) };
}
