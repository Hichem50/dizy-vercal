import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/admin/contact → messages « Contact » reçus.
export async function GET() {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("contact_messages")
      .select("id,name,email,message,read,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    const messages = (data ?? []).map((m: any) => ({
      id: m.id, name: m.name, email: m.email, message: m.message, read: Boolean(m.read), createdAt: m.created_at,
    }));
    return NextResponse.json({ messages, unread: messages.filter((m) => !m.read).length });
  } catch (err) {
    return serverError(err);
  }
}

// PATCH /api/admin/contact { id } → marque lu.
export async function PATCH(req: Request) {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  try {
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    if (!id) return NextResponse.json({ error: "INVALID" }, { status: 400 });
    const admin = createAdminClient();
    await admin.from("contact_messages").update({ read: true }).eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
