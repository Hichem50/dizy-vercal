import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// Fil de support de l'utilisateur connecté (échange avec l'administration).
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = createAdminClient();
    // Messages envoyés par l'utilisateur (from_id) ou reçus de l'admin (to_id).
    const { data: sent } = await db.from("admin_messages").select("id,from_id,to_id,body,created_at").eq("from_id", user.id);
    const { data: recv } = await db.from("admin_messages").select("id,from_id,to_id,body,created_at").eq("to_id", user.id);
    const all = [...(sent ?? []), ...(recv ?? [])]
      .sort((a: any, b: any) => String(a.created_at).localeCompare(String(b.created_at)))
      .map((m: any) => ({ id: m.id, body: m.body, fromAdmin: !m.from_id, createdAt: m.created_at }));
    return NextResponse.json({ messages: all });
  } catch (err) {
    return serverError(err);
  }
}

// POST { body } → l'utilisateur envoie un message au support.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const text = String(body?.body ?? "").trim().slice(0, 2000);
    if (!text) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    const db = createAdminClient();
    const { error } = await db.from("admin_messages").insert({ from_id: user.id, to_id: null, subject: "Support", body: text });
    if (error) return NextResponse.json({ error: "SEND_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
