import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { notify } from "@/lib/server/notify";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET → fils de support regroupés par utilisateur (pour l'admin).
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = createAdminClient();
    const { data } = await db.from("admin_messages").select("id,from_id,to_id,body,created_at").order("created_at", { ascending: true });
    const rows = data ?? [];
    // Clé du fil = l'utilisateur concerné (from_id s'il écrit, to_id si l'admin répond).
    const threads: Record<string, { userId: string; messages: any[] }> = {};
    for (const m of rows) {
      const uid = m.from_id || m.to_id;
      if (!uid) continue;
      if (!threads[uid]) threads[uid] = { userId: uid, messages: [] };
      threads[uid].messages.push({ body: m.body, fromAdmin: !m.from_id, createdAt: m.created_at });
    }
    const userIds = Object.keys(threads);
    const emails: Record<string, string> = {};
    if (userIds.length) {
      const { data: us } = await db.from("users").select("id,email").in("id", userIds);
      for (const u of us ?? []) emails[u.id] = u.email || "";
    }
    const out = userIds.map((uid) => ({
      userId: uid,
      email: emails[uid] || "",
      messages: threads[uid].messages,
      last: threads[uid].messages[threads[uid].messages.length - 1]?.createdAt,
    })).sort((a, b) => String(b.last).localeCompare(String(a.last)));
    return NextResponse.json({ threads: out });
  } catch (err) {
    return serverError(err);
  }
}

// POST { userId, body } → l'admin répond à un utilisateur.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const userId = String(body?.userId ?? "");
    const text = String(body?.body ?? "").trim().slice(0, 2000);
    if (!userId || !text) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    const db = createAdminClient();
    const { error } = await db.from("admin_messages").insert({ from_id: null, to_id: userId, subject: "Support", body: text });
    if (error) return NextResponse.json({ error: "SEND_FAILED", message: error.message }, { status: 500 });
    await notify(db, userId, "ADMIN_MESSAGE", text);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
