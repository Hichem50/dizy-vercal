import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { storeBySlug } from "@/lib/server/store-reviews";
import { envError, serverError } from "@/lib/server/http";
import { hitLimit, sweep } from "@/lib/server/rate-limit-db";

export const dynamic = "force-dynamic";

// POST /api/stores/[slug]/feedback { message } → message PRIVÉ au vendeur.
// Connexion obligatoire (responsabilité, anti-spam). Jamais public.
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const store = await storeBySlug(params.slug);
    if (!store) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    if (user.id === store.ownerId) {
      return NextResponse.json({ error: "OWN_STORE" }, { status: 403 });
    }

    // Anti-spam : 5 messages / 10 min par utilisateur et par boutique.
    sweep();
    const limit = await hitLimit("store-feedback:" + user.id + ":" + store.id, 5, 10 * 60_000, 10 * 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "TOO_MANY", message: "Trop de messages. Réessayez plus tard." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
    }

    const body = await req.json().catch(() => null);
    const message = String(body?.message ?? "").trim().slice(0, 1000);
    if (message.length < 3) return NextResponse.json({ error: "EMPTY" }, { status: 400 });

    const admin = createAdminClient();
    const { error } = await admin
      .from("store_feedback")
      .insert({ store_id: store.id, sender_id: user.id, message });
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
