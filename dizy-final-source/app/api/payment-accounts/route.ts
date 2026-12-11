import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

const METHODS = ["BARIDIMOB", "RIP", "REDOTPAY"] as const;

// GET /api/payment-accounts → comptes officiels de Dizy pour effectuer un paiement.
// RÉSERVÉ aux utilisateurs connectés : un visiteur anonyme ne reçoit AUCUN numéro
// (protection des comptes de réception contre le scraping). Le titulaire (holder)
// n'est JAMAIS renvoyé au client — il prêtait à confusion (paiement centralisé).
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ accounts: {}, note: "", auth: false });

    const admin = createAdminClient();
    const { data } = await admin
      .from("platform_settings")
      .select("admin_accounts")
      .eq("id", "singleton")
      .maybeSingle();

    const raw = (data?.admin_accounts ?? {}) as any;
    const accounts: Record<string, { number: string }> = {};
    for (const m of METHODS) {
      const a = raw && typeof raw === "object" ? raw[m] : null;
      const number = a && typeof a.number === "string" ? a.number.trim() : "";
      if (number) accounts[m] = { number };
    }
    const note = raw && typeof raw.note === "string" ? raw.note.trim() : "";
    return NextResponse.json({ accounts, note, auth: true });
  } catch (err) {
    return serverError(err);
  }
}
