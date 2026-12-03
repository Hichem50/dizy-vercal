import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/admin/users → liste des utilisateurs inscrits.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = createAdminClient();
    const { data, error } = await db
      .from("users")
      .select("id,email,full_name,role,status,created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const users = (data ?? []).map((u: any) => ({
      id: u.id,
      email: u.email,
      fullName: u.full_name,
      role: u.role,
      status: u.status ?? "active",
      createdAt: u.created_at,
    }));
    return NextResponse.json({ users });
  } catch (err) {
    return serverError(err);
  }
}

// POST { id, action } → ban / unban / changer le rôle d'un utilisateur.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const action = String(body?.action ?? "");
    if (!id) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    const db = createAdminClient();

    const patch: Record<string, any> = { updated_at: new Date().toISOString() };
    if (action === "ban") patch.status = "banned";
    else if (action === "unban") patch.status = "active";
    else if (action === "makeSeller") patch.role = "SELLER";
    else if (action === "makeBuyer") patch.role = "BUYER";
    else return NextResponse.json({ error: "INVALID_ACTION" }, { status: 400 });

    const { error } = await db.from("users").update(patch).eq("id", id);
    if (error) return NextResponse.json({ error: "UPDATE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
