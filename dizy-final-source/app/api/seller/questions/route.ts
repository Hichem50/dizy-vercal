import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/auth/session";
import { notify } from "@/lib/server/notify";
import { stripContact } from "@/lib/contact-filter";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

async function sellerProducts(admin: any, userId: string): Promise<{ ids: string[]; titles: Record<string, string> }> {
  const { data: store } = await admin.from("stores").select("id").eq("owner_id", userId).maybeSingle();
  if (!store) return { ids: [], titles: {} };
  const { data: prods } = await admin.from("products").select("id,title").eq("store_id", store.id);
  const ids = (prods ?? []).map((p: any) => p.id);
  const titles: Record<string, string> = {};
  for (const p of prods ?? []) titles[p.id] = p.title;
  return { ids, titles };
}

// GET /api/seller/questions → toutes les questions sur les produits du vendeur.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    let user;
    try { user = await requireRole(["SELLER", "ADMIN"]); } catch { return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 }); }
    const admin = createAdminClient();
    const { ids, titles } = await sellerProducts(admin, user.id);
    if (ids.length === 0) return NextResponse.json({ questions: [] });
    const { data, error } = await admin
      .from("product_questions")
      .select("id,product_id,question,answer,status,created_at,answered_at")
      .in("product_id", ids)
      .neq("status", "HIDDEN")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return NextResponse.json({ questions: [] });
    const questions = (data ?? []).map((q: any) => ({
      id: q.id, productId: q.product_id, productTitle: titles[q.product_id] ?? "",
      question: q.question, answer: q.answer ?? null, status: q.status,
      createdAt: q.created_at, answeredAt: q.answered_at ?? null,
    }));
    return NextResponse.json({ questions });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/seller/questions → { id, answer } : le vendeur répond à une question de son produit.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    let user;
    try { user = await requireRole(["SELLER", "ADMIN"]); } catch { return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 }); }
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const answer = stripContact(String(body?.answer ?? "").trim().slice(0, 1000));
    if (!id || answer.length < 1) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    const admin = createAdminClient();
    const { data: q } = await admin.from("product_questions").select("id,product_id,asker_id").eq("id", id).maybeSingle();
    if (!q) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    const { ids } = await sellerProducts(admin, user.id);
    if (!ids.includes(q.product_id)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

    const { error } = await admin
      .from("product_questions")
      .update({ answer, status: "ANSWERED", answered_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });

    await notify(admin, q.asker_id, "QUESTION_ANSWERED");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
