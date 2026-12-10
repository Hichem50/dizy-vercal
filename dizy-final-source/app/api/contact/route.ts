import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { envError, serverError } from "@/lib/server/http";
import { hitLimit, sweep } from "@/lib/server/rate-limit-db";

export const dynamic = "force-dynamic";

function ip(req: Request): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  return xff.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

// POST /api/contact { name, email, message } → arrive dans la boîte admin.
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    sweep();
    const limit = await hitLimit("contact:" + ip(req), 5, 10 * 60_000, 10 * 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "TOO_MANY", message: "Trop d'envois. Réessayez plus tard." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
    }
    const body = await req.json().catch(() => null);
    const name = String(body?.name ?? "").trim().slice(0, 120);
    const email = String(body?.email ?? "").trim().slice(0, 160);
    const message = String(body?.message ?? "").trim().slice(0, 2000);
    const okEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
    if (name.length < 2 || !okEmail || message.length < 3) {
      return NextResponse.json({ error: "INVALID" }, { status: 400 });
    }
    const admin = createAdminClient();
    const { error } = await admin.from("contact_messages").insert({ name, email, message });
    if (error) return NextResponse.json({ error: "SAVE_FAILED", message: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
