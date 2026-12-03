import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { notify, storeOwnerId } from "@/lib/server/notify";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// POST { storeId?, userId?, message } → envoie un message de l'administration à un utilisateur/vendeur.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const message = String(body?.message ?? "").trim().slice(0, 500);
    if (!message) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    const db = createAdminClient();
    let userId: string | null = body?.userId ? String(body.userId) : null;
    if (!userId && body?.storeId) userId = await storeOwnerId(db, String(body.storeId));
    if (!userId) return NextResponse.json({ error: "NO_TARGET" }, { status: 400 });

    await notify(db, userId, "ADMIN_MESSAGE", message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
