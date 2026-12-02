import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// POST { email } → renvoie l'e-mail de confirmation d'inscription.
// Réponse toujours { ok: true } pour ne pas révéler si l'e-mail existe.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!email || !/.+@.+\..+/.test(email)) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    const supabase = createClient();
    await supabase.auth.resend({ type: "signup", email }).catch(() => {});
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
