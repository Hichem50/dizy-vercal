import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// IP réel du client, derrière Cloudflare puis Vercel.
function realIp(request: NextRequest): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    (request as any).ip ||
    ""
  );
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // ===== Protection de l'espace admin (tout est désactivé tant que les variables ne sont pas posées) =====
  const adminSlug = (process.env.ADMIN_PATH || "admin").replace(/^\/+|\/+$/g, "");
  const isDefaultAdmin = path === "/admin" || path.startsWith("/admin/");
  const isSecretAdmin = adminSlug !== "admin" && (path === "/" + adminSlug || path.startsWith("/" + adminSlug + "/"));
  const isAdminApi = path === "/api/admin" || path.startsWith("/api/admin/");
  if (isDefaultAdmin || isSecretAdmin || isAdminApi) {
    // ⑤ Liste blanche d'IP : active uniquement si ADMIN_IP_ALLOWLIST est définie. Vide → aucun filtrage.
    const allow = (process.env.ADMIN_IP_ALLOWLIST || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (allow.length > 0 && !allow.includes(realIp(request))) {
      return new NextResponse("Not Found", { status: 404 });
    }
    // ④ Chemin admin secret : si ADMIN_PATH est défini, on masque /admin (404) et on réécrit le chemin secret.
    if (adminSlug !== "admin") {
      if (isDefaultAdmin) return new NextResponse("Not Found", { status: 404 });
      if (isSecretAdmin) {
        const rest = path.slice(("/" + adminSlug).length);
        const u = request.nextUrl.clone();
        u.pathname = "/admin" + rest;
        return NextResponse.rewrite(u);
      }
    }
  }

  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Si les variables manquent, ne jamais casser la page.
  if (!url || !key) return response;

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: any }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    // Rafraîchit la session au mieux ; ne doit jamais faire échouer la requête.
    await supabase.auth.getUser();
  } catch {
    // best-effort : on renvoie la réponse telle quelle
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
