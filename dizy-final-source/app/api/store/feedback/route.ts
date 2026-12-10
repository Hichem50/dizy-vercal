import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { firstName } from "@/lib/server/store-reviews";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

async function ownStoreId(userId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("stores").select("id").eq("owner_id", userId).maybeSingle();
  return data?.id ?? null;
}

// GET /api/store/feedback → messages privés reçus par la boutique du vendeur.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const storeId = await ownStoreId(user.id);
    if (!storeId) return NextResponse.json({ feedback: [], unread: 0 });

    const admin = createAdminClient();
    const { data } = await admin
      .from("store_feedback")
      .select("id,message,read,created_at,users(full_name)")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false })
      .limit(100);

    const feedback = (data ?? []).map((f: any) => ({
      id: f.id, message: f.message, read: Boolean(f.read),
      senderName: firstName(f.users?.full_name) || null, createdAt: f.created_at,
    }));
    const unread = feedback.filter((f) => !f.read).length;
    return NextResponse.json({ feedback, unread });
  } catch (err) {
    return serverError(err);
  }
}

// PATCH /api/store/feedback { id } → marque un message comme lu.
export async function PATCH(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const storeId = await ownStoreId(user.id);
    if (!storeId) return NextResponse.json({ error: "NO_STORE" }, { status: 400 });

    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    if (!id) return NextResponse.json({ error: "INVALID" }, { status: 400 });

    const admin = createAdminClient();
    await admin.from("store_feedback").update({ read: true }).eq("id", id).eq("store_id", storeId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
