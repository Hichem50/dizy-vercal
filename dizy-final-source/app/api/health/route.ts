import { NextResponse } from "next/server";
import { missingEnv } from "@/lib/server/http";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";

// Diagnostic. Les DÉTAILS (variables manquantes, erreurs de base) ne sont visibles
// que par l'administrateur connecté — sinon un visiteur/scanner apprendrait la stack
// et l'état interne. Public : un simple { ok } sans aucun détail.
export async function GET() {
  const miss = missingEnv();
  let dbOk = false;
  let dbErr: string | null = null;

  if (miss.length === 0) {
    try {
      const admin = createAdminClient();
      const { error } = await admin.from("users").select("id").limit(1);
      dbOk = !error;
      dbErr = error ? error.message : null;
    } catch (e) {
      dbErr = e instanceof Error ? e.message : String(e);
    }
  }

  const ok = miss.length === 0 && dbOk;

  // Public : rien d'autre que l'état global.
  if (!isAdmin()) return NextResponse.json({ ok });

  // Admin : diagnostic complet.
  return NextResponse.json({
    ok,
    env: { configured: miss.length === 0, missing: miss },
    db: dbOk ? { ok: true } : { ok: false, error: dbErr, hint: "Exécutez supabase/schema.sql et les GRANT sur CE projet Supabase." },
    ts: Date.now(),
  });
}
