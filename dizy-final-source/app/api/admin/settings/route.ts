import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

const METHODS = ["CCP", "BARIDIMOB", "RIP", "REDOTPAY"] as const;
type Method = (typeof METHODS)[number];
type Account = { number: string; holder: string };

// Normalise la structure des comptes officiels : une entrée par méthode { number, holder } + une note.
function normalizeAccounts(raw: any): { accounts: Record<Method, Account>; note: string } {
  const accounts = {} as Record<Method, Account>;
  for (const m of METHODS) {
    const a = raw && typeof raw === "object" ? raw[m] : null;
    accounts[m] = {
      number: a && typeof a.number === "string" ? a.number.trim().slice(0, 80) : "",
      holder: a && typeof a.holder === "string" ? a.holder.trim().slice(0, 80) : "",
    };
  }
  const note = raw && typeof raw.note === "string" ? raw.note.trim().slice(0, 300) : "";
  return { accounts, note };
}

// GET /api/admin/settings → comptes officiels + prix d'abonnement (admin uniquement).
export async function GET() {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("platform_settings")
      .select("admin_accounts,subscription_price")
      .eq("id", "singleton")
      .maybeSingle();
    const { accounts, note } = normalizeAccounts(data?.admin_accounts ?? {});
    return NextResponse.json({ accounts, note, subscriptionPrice: data?.subscription_price ?? 4000 });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/admin/settings → enregistre les comptes officiels (+ prix) dans platform_settings.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  try {
    const body = await req.json().catch(() => null);
    const { accounts, note } = normalizeAccounts(body?.accounts ?? {});
    const merged: Record<string, any> = { ...accounts, note };

    const patch: Record<string, any> = { admin_accounts: merged, updated_at: new Date().toISOString() };
    const price = Number(body?.subscriptionPrice);
    if (Number.isFinite(price) && price >= 0) patch.subscription_price = Math.floor(price);

    const admin = createAdminClient();
    const { error } = await admin
      .from("platform_settings")
      .upsert({ id: "singleton", ...patch }, { onConflict: "id" });
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, accounts, note, subscriptionPrice: patch.subscription_price });
  } catch (err) {
    return serverError(err);
  }
}
