import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { notify, productOwnerId } from "@/lib/server/notify";
import { stripContact, hadContact } from "@/lib/contact-filter";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// Prénom affiché publiquement (on ne montre jamais le nom complet).
function firstName(full: string | null): string {
  const n = (full || "").trim().split(/\s+/)[0] || "";
  return n || "Client";
}

// GET /api/products/[id]/questions → questions publiques d'un produit (hors masquées).
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("product_questions")
      .select("id,question,answer,status,created_at,answered_at,users:asker_id(full_name)")
      .eq("product_id", params.id)
      .neq("status", "HIDDEN")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return NextResponse.json({ questions: [] }); // table absente / erreur → vide
    const questions = (data ?? []).map((q: any) => {
      const u = Array.isArray(q.users) ? q.users[0] : q.users;
      return {
        id: q.id, question: q.question, answer: q.answer ?? null,
        status: q.status, askerName: firstName(u?.full_name ?? null),
        createdAt: q.created_at, answeredAt: q.answered_at ?? null,
      };
    });
    return NextResponse.json({ questions });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/products/[id]/questions → un utilisateur connecté pose une question.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const raw = String(body?.question ?? "").trim().slice(0, 500);
    if (raw.length < 3) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    const masked = hadContact(raw);
    const question = stripContact(raw);

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("product_questions")
      .insert({ product_id: params.id, asker_id: user.id, question, status: "OPEN" })
      .select("id,created_at")
      .single();
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });

    // Notifier le vendeur.
    const ownerId = await productOwnerId(admin, params.id);
    await notify(admin, ownerId, "NEW_QUESTION");

    return NextResponse.json({ ok: true, id: data?.id, masked });
  } catch (err) {
    return serverError(err);
  }
}
