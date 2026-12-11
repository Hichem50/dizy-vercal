import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

async function ownStoreId(userId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("stores").select("id").eq("owner_id", userId).maybeSingle();
  return data?.id ?? null;
}

// GET → coupons de la boutique du vendeur.
export async function GET() {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const storeId = await ownStoreId(user.id);
    if (!storeId) return NextResponse.json({ coupons: [] });
    const admin = createAdminClient();
    const { data } = await admin
      .from("coupons")
      .select("id,code,kind,value,active,max_uses,used_count,expires_at,created_at")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false })
      .limit(100);
    return NextResponse.json({ coupons: data ?? [] });
  } catch (err) {
    return serverError(err);
  }
}

// POST { code, kind, value, maxUses?, expiresAt? } → crée un coupon.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const storeId = await ownStoreId(user.id);
    if (!storeId) return NextResponse.json({ error: "NO_STORE" }, { status: 400 });

    const body = await req.json().catch(() => null);
    const code = String(body?.code ?? "").trim().toUpperCase().slice(0, 40).replace(/\s+/g, "");
    const kind = body?.kind === "FIXED" ? "FIXED" : "PERCENT";
    const value = Math.round(Number(body?.value));
    const maxUses = body?.maxUses ? Math.max(1, Math.round(Number(body.maxUses))) : null;
    const expiresAt = body?.expiresAt ? new Date(String(body.expiresAt)).toISOString() : null;
    if (!code || !Number.isFinite(value) || value <= 0 || (kind === "PERCENT" && value > 90)) {
      return NextResponse.json({ error: "INVALID" }, { status: 400 });
    }
    const admin = createAdminClient();
    const { error } = await admin.from("coupons").insert({ store_id: storeId, code, kind, value, max_uses: maxUses, expires_at: expiresAt });
    if (error) {
      const dup = /duplicate|unique/i.test(error.message);
      return NextResponse.json({ error: dup ? "DUPLICATE" : "SAVE_FAILED", message: error.message }, { status: dup ? 409 : 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}

// PATCH { id, active } (activer/désactiver) ou { id, delete:true }.
export async function PATCH(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const storeId = await ownStoreId(user.id);
    if (!storeId) return NextResponse.json({ error: "NO_STORE" }, { status: 400 });
    const body = await req.json().catch(() => null);
    const id = String(body?.id ?? "");
    if (!id) return NextResponse.json({ error: "INVALID" }, { status: 400 });
    const admin = createAdminClient();
    if (body?.delete === true) {
      await admin.from("coupons").delete().eq("id", id).eq("store_id", storeId);
    } else {
      await admin.from("coupons").update({ active: Boolean(body?.active) }).eq("id", id).eq("store_id", storeId);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
