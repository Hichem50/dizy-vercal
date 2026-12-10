// Limiteur de tentatives PARTAGÉ (table Supabase), robuste sur Vercel (multi-instances).
// Fail-safe : si la table n'existe pas encore ou la base échoue, on retombe sur le
// limiteur en mémoire — rien ne casse (le login continue de fonctionner).
import { createAdminClient } from "@/lib/supabase/admin";
import { hitLimit as memHit, resetLimit as memReset, sweep as memSweep, type RateResult } from "@/lib/server/rate-limit";

export type { RateResult };
export const sweep = memSweep;

export async function hitLimit(key: string, max = 5, windowMs = 10 * 60_000, lockMs = 10 * 60_000): Promise<RateResult> {
  try {
    const admin = createAdminClient();
    const now = Date.now();
    const { data, error } = await admin
      .from("rate_limits")
      .select("count,first_ms,locked_until_ms")
      .eq("key", key)
      .maybeSingle();
    if (error) return memHit(key, max, windowMs, lockMs);

    if (data && Number(data.locked_until_ms) > now) {
      return { allowed: false, retryAfter: Math.ceil((Number(data.locked_until_ms) - now) / 1000) };
    }
    if (!data || now - Number(data.first_ms) > windowMs) {
      await admin.from("rate_limits").upsert({ key, count: 1, first_ms: now, locked_until_ms: 0, updated_at: new Date().toISOString() });
      return { allowed: true, retryAfter: 0 };
    }
    const count = Number(data.count) + 1;
    if (count > max) {
      await admin.from("rate_limits").update({ count, locked_until_ms: now + lockMs, updated_at: new Date().toISOString() }).eq("key", key);
      return { allowed: false, retryAfter: Math.ceil(lockMs / 1000) };
    }
    await admin.from("rate_limits").update({ count, updated_at: new Date().toISOString() }).eq("key", key);
    return { allowed: true, retryAfter: 0 };
  } catch {
    return memHit(key, max, windowMs, lockMs);
  }
}

export async function resetLimit(key: string): Promise<void> {
  try {
    await createAdminClient().from("rate_limits").delete().eq("key", key);
  } catch {
    /* ignore */
  }
  memReset(key);
}
