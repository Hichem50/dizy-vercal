import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

const METHODS = ["CCP", "BARIDIMOB", "RIP", "REDOTPAY"] as const;

// GET /api/payment-accounts → comptes officiels de Dizy, affichés à l'acheteur pour qu'il paie
// le BON compte. Public (un compte de réception est destiné à être partagé).
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("platform_settings")
      .select("admin_accounts")
      .eq("id", "singleton")
      .maybeSingle();

    const raw = (data?.admin_accounts ?? {}) as any;
    const accounts: Record<string, { number: string; holder: string }> = {};
    for (const m of METHODS) {
      const a = raw && typeof raw === "object" ? raw[m] : null;
      const number = a && typeof a.number === "string" ? a.number.trim() : "";
      const holder = a && typeof a.holder === "string" ? a.holder.trim() : "";
      if (number) accounts[m] = { number, holder };
    }
    const note = raw && typeof raw.note === "string" ? raw.note.trim() : "";
    return NextResponse.json({ accounts, note });
  } catch (err) {
    return serverError(err);
  }
}
