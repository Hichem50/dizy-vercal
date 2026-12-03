import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

function slugify(s: string) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

// GET /api/store → boutique du vendeur connecté (nom, slug, description).
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const admin = createAdminClient();
    const { data: store } = await admin
      .from("stores")
      .select("name,slug,description,status,logo_url,banner_url,verified,verification_status")
      .eq("owner_id", user.id)
      .maybeSingle();
    if (!store) return NextResponse.json({ store: { name: "", slug: "", description: "", status: null, logo_url: null, banner_url: null, verified: false, verification_status: "NONE" } });
    return NextResponse.json({ store });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/store → crée ou met à jour la boutique (nom + description).
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SELLER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
    const body = await req.json().catch(() => null);
    const name = String(body?.name ?? "").trim();
    const description = body?.description ? String(body.description).trim() : null;
    // undefined = champ non fourni (ne pas écraser) ; "" = effacer ; sinon = nouvelle URL.
    const logo_url = body?.logoUrl === undefined ? undefined : (body.logoUrl ? String(body.logoUrl).trim() : null);
    const banner_url = body?.bannerUrl === undefined ? undefined : (body.bannerUrl ? String(body.bannerUrl).trim() : null);
    if (!name || name.length > 80) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

    const admin = createAdminClient();
    const { data: existing } = await admin.from("stores").select("id").eq("owner_id", user.id).maybeSingle();

    if (existing) {
      const patch: Record<string, any> = { name, description, updated_at: new Date().toISOString() };
      if (logo_url !== undefined) patch.logo_url = logo_url;
      if (banner_url !== undefined) patch.banner_url = banner_url;
      const { data: updated, error } = await admin
        .from("stores")
        .update(patch)
        .eq("id", existing.id)
        .select("name,slug,description,status,logo_url,banner_url")
        .single();
      if (error) return NextResponse.json({ error: "STORE_SAVE_FAILED", message: error.message }, { status: 500 });
      return NextResponse.json({ ok: true, store: updated });
    }

    let slug = slugify(name) || "store-" + user.id.slice(0, 8);
    const { data: clash } = await admin.from("stores").select("id").eq("slug", slug).maybeSingle();
    if (clash) slug = slug + "-" + user.id.slice(0, 4);
    const { data: created, error } = await admin
      .from("stores")
      .insert({ owner_id: user.id, name, slug, description, status: "PENDING", logo_url: logo_url ?? null, banner_url: banner_url ?? null })
      .select("name,slug,description,status,logo_url,banner_url")
      .single();
    if (error) return NextResponse.json({ error: "STORE_SAVE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, store: created });
  } catch (err) {
    return serverError(err);
  }
}
