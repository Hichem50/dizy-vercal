import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

function firstName(full: string | null): string {
  return (full || "").trim().split(/\s+/)[0] || "Client";
}

// GET /api/admin/questions → toutes les questions (modération).
export async function GET() {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("product_questions")
      .select("id,question,answer,status,created_at,products:product_id(title),users:asker_id(full_name)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return NextResponse.json({ questions: [] });
    const questions = (data ?? []).map((q: any) => {
      const p = Array.isArray(q.products) ? q.products[0] : q.products;
      const u = Array.isArray(q.users) ? q.users[0] : q.users;
      return {
        id: q.id, question: q.question, answer: q.answer ?? null, status: q.status,
        productTitle: p?.title ?? "—", askerName: firstName(u?.full_name ?? null), createdAt: q.created_at,
      };
    });
    return NextResponse.json({ questions });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/admin/questions → { id, action: "hide" | "unhide" | "delete" }
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  try {
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const action = String(body?.action ?? "");
    if (!id || !["hide", "unhide", "delete"].includes(action)) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    const admin = createAdminClient();
    if (action === "delete") {
      const { error } = await admin.from("product_questions").delete().eq("id", id);
      if (error) return NextResponse.json({ error: "FAILED", message: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, action });
    }
    if (action === "hide") {
      const { error } = await admin.from("product_questions").update({ status: "HIDDEN" }).eq("id", id);
      if (error) return NextResponse.json({ error: "FAILED", message: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, action });
    }
    // unhide : réouvre (ANSWERED si une réponse existe, sinon OPEN)
    const { data: q } = await admin.from("product_questions").select("answer").eq("id", id).maybeSingle();
    const status = q?.answer ? "ANSWERED" : "OPEN";
    const { error } = await admin.from("product_questions").update({ status }).eq("id", id);
    if (error) return NextResponse.json({ error: "FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, action, status });
  } catch (err) {
    return serverError(err);
  }
}
