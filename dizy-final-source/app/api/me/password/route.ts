import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// POST /api/me/password → l'utilisateur connecté change son mot de passe.
// On vérifie d'abord le mot de passe actuel (sécurité), puis on met à jour.
export async function POST(req: Request) {
  const envErr = envError();
  if (envErr) return envErr;
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !user.email) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const body = await req.json().catch(() => null);
    const currentPassword = String(body?.currentPassword ?? "");
    const newPassword = String(body?.newPassword ?? "");
    if (newPassword.length < 8) return NextResponse.json({ error: "WEAK_PASSWORD" }, { status: 400 });

    // Vérifie le mot de passe actuel.
    const { error: signErr } = await supabase.auth.signInWithPassword({ email: user.email, password: currentPassword });
    if (signErr) return NextResponse.json({ error: "WRONG_CURRENT" }, { status: 400 });

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return NextResponse.json({ error: "UPDATE_FAILED", message: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
