import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/notifications → les notifications de l'utilisateur connecté + nombre non lues.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const admin = createAdminClient();
    const { data } = await admin
      .from("notifications")
      .select("id,type,body,read_at,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    const list = data ?? [];
    return NextResponse.json({
      unread: list.filter((n: any) => !n.read_at).length,
      notifications: list.slice(0, 50).map((n: any) => ({
        id: n.id, type: n.type, body: n.body ?? "", read: Boolean(n.read_at), createdAt: n.created_at,
      })),
    });
  } catch (err) {
    return serverError(err);
  }
}

// POST { action: "read", id? } → marque une notification (ou toutes) comme lue.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const id = body?.id ? String(body.id) : null;
    const admin = createAdminClient();
    const now = new Date().toISOString();
    if (id) {
      await admin.from("notifications").update({ read_at: now }).eq("id", id).eq("user_id", user.id);
    } else {
      await admin.from("notifications").update({ read_at: now }).eq("user_id", user.id);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
