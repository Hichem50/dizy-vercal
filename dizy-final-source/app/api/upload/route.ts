import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { envError, serverError } from "@/lib/server/http";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BUCKET = "product-files";      // privé : fichiers livrables + reçus
const MEDIA_BUCKET = "public-media";  // public : images/vidéos produits + habillage boutique
const MAX = 50 * 1024 * 1024; // 50 Mo

// POST /api/upload (multipart) → téléverse le fichier produit dans un bucket privé,
// renvoie son chemin de stockage (jamais une URL publique).
export async function POST(req: Request) {
  const e = envError();
  if (e) return e;
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

    const form = await req.formData();
    const file = form.get("file");
    const kind = String(form.get("kind") || "product"); // "product" | "receipt" | "media"
    // Un fichier produit ou un média (image/vidéo/habillage) n'est téléversable que par un vendeur ;
    // un reçu, par tout utilisateur connecté.
    if ((kind === "product" || kind === "media") && user.role !== "SELLER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "NO_FILE" }, { status: 400 });
    }
    if (file.size > MAX) {
      return NextResponse.json({ error: "TOO_LARGE", message: "Fichier trop volumineux (max 50 Mo)." }, { status: 400 });
    }

    const admin = createAdminClient();
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "fichier";
    const buf = Buffer.from(await file.arrayBuffer());

    // kind=media → bucket PUBLIC : l'URL publique est renvoyée pour affichage direct (catalogue, boutique).
    if (kind === "media") {
      // Sécurité : le bucket public ne doit accepter que des images/vidéos.
      // On refuse notamment SVG et HTML (script embarqué → XSS stocké servi depuis le domaine).
      const MEDIA_OK = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "video/mp4", "video/webm"]);
      if (!MEDIA_OK.has(file.type)) {
        return NextResponse.json(
          { error: "BAD_TYPE", message: "Type non autorisé : images (JPG, PNG, WebP, GIF, AVIF) ou vidéos (MP4, WebM) uniquement." },
          { status: 400 },
        );
      }
      // Crée le bucket s'il n'existe pas, PUIS force public (au cas où il aurait été créé privé
      // auparavant — sinon getPublicUrl renvoie une URL qui répond 403 et l'image reste vide).
      await admin.storage.createBucket(MEDIA_BUCKET, { public: true });
      await admin.storage.updateBucket(MEDIA_BUCKET, { public: true });
      const path = `media/${user.id}/${Date.now()}-${safe}`;
      const { error } = await admin.storage
        .from(MEDIA_BUCKET)
        .upload(path, buf, { contentType: file.type || "application/octet-stream", upsert: false });
      if (error) return NextResponse.json({ error: "UPLOAD_FAILED", message: error.message }, { status: 500 });
      const { data: pub } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      return NextResponse.json({ ok: true, path, url: pub.publicUrl });
    }

    // kind=product | receipt | verification → bucket PRIVÉ (jamais d'URL publique).
    await admin.storage.createBucket(BUCKET, { public: false });
    const prefix = kind === "receipt" ? "receipts" : kind === "verification" ? "verifications" : "products";
    const path = `${prefix}/${user.id}/${Date.now()}-${safe}`;
    const { error } = await admin.storage
      .from(BUCKET)
      .upload(path, buf, { contentType: file.type || "application/octet-stream", upsert: false });
    if (error) return NextResponse.json({ error: "UPLOAD_FAILED", message: error.message }, { status: 500 });

    return NextResponse.json({ ok: true, path });
  } catch (err) {
    return serverError(err);
  }
}
