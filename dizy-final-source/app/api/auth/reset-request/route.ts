import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// POST { email } → envoie un e-mail de réinitialisation de mot de passe (lien vers /reset).
// Réponse toujours { ok: true } pour ne pas révéler si l'e-mail existe.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!email || !/.+@.+\..+/.test(email)) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    // Origine pour le lien de retour : en-tête de la requête, sinon variable d'env.
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/reset` }).catch(() => {});
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
