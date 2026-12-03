import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/server/admin-auth";
import { notify } from "@/lib/server/notify";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/admin/stores → toutes les boutiques (en attente d'abord) pour modération.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = createAdminClient();
    const { data, error } = await db
      .from("stores")
      .select("id,name,slug,status,owner_id,verified,verification_status,verification_doc,created_at")
      .order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const rows = data ?? [];
    const ownerIds = Array.from(new Set(rows.map((s: any) => s.owner_id)));
    const owners: Record<string, string> = {};
    if (ownerIds.length) {
      const { data: users } = await db.from("users").select("id,email").in("id", ownerIds);
      for (const u of users ?? []) owners[u.id] = u.email || "";
    }
    const stores = await Promise.all(rows.map(async (s: any) => {
      let docUrl: string | null = null;
      if (s.verification_doc) {
        const { data: signed } = await db.storage.from("product-files").createSignedUrl(s.verification_doc, 300);
        docUrl = signed?.signedUrl ?? null;
      }
      return {
        id: s.id, name: s.name, slug: s.slug, status: s.status, ownerEmail: owners[s.owner_id] || "",
        verified: s.verified, verificationStatus: s.verification_status, docUrl, createdAt: s.created_at,
      };
    }));
    return NextResponse.json({ stores });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/admin/stores → { id, action: "approve" | "suspend" }.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    if (!isAdmin()) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    const action = String(body?.action ?? "");
    const allowed = ["approve", "suspend", "verify", "reject-verification"];
    if (!id || !allowed.includes(action)) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    const db = createAdminClient();
    const { data: store } = await db.from("stores").select("id,owner_id").eq("id", id).maybeSingle();
    if (!store) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

    // Vérification d'identité (KYC).
    if (action === "verify" || action === "reject-verification") {
      const verified = action === "verify";
      const { error } = await db
        .from("stores")
        .update({ verified, verification_status: verified ? "VERIFIED" : "REJECTED", updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) return NextResponse.json({ error: "UPDATE_FAILED", message: error.message }, { status: 500 });
      await notify(db, store.owner_id, verified ? "STORE_VERIFIED" : "STORE_VERIFICATION_REJECTED", "");
      return NextResponse.json({ ok: true, verified });
    }

    const status = action === "approve" ? "ACTIVE" : "SUSPENDED";
    const { error } = await db.from("stores").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) return NextResponse.json({ error: "UPDATE_FAILED", message: error.message }, { status: 500 });
    await notify(db, store.owner_id, action === "approve" ? "STORE_APPROVED" : "STORE_SUSPENDED", "");
    return NextResponse.json({ ok: true, status });
  } catch (err) {
    return serverError(err);
  }
}
