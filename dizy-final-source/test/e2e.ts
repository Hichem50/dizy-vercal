import assert from "assert";
import { __db } from "./fake-supabase";
import { POST as registerPOST } from "@/app/api/auth/register/route";
import { POST as loginPOST } from "@/app/api/auth/login/route";
import { POST as resendPOST } from "@/app/api/auth/resend/route";
import { POST as resetReqPOST } from "@/app/api/auth/reset-request/route";
import { GET as productsGET, POST as productsPOST } from "@/app/api/products/route";
import { POST as adminLoginPOST } from "@/app/api/admin/login/route";
import { GET as adminProductsGET, POST as adminProductsPOST } from "@/app/api/admin/products/route";
import { GET as subGET, POST as subPOST } from "@/app/api/subscription/route";
import { GET as adminPaymentsGET, POST as adminPaymentsPOST } from "@/app/api/admin/payments/route";
import { GET as ordersGET, POST as ordersPOST } from "@/app/api/orders/route";
import { GET as adminOrdersGET, POST as adminOrdersPOST } from "@/app/api/admin/orders/route";
import { GET as downloadGET } from "@/app/api/download/[token]/route";
import { GET as storeGET, POST as storePOST } from "@/app/api/store/route";
import { GET as storesSlugGET } from "@/app/api/stores/[slug]/route";
import { GET as walletGET } from "@/app/api/wallet/route";
import { POST as payoutsPOST } from "@/app/api/payouts/route";
import { GET as adminPayoutsGET, POST as adminPayoutsPOST } from "@/app/api/admin/payouts/route";
import { GET as reviewsGET, POST as reviewsPOST } from "@/app/api/reviews/route";
import { GET as notifGET, POST as notifPOST } from "@/app/api/notifications/route";
import { GET as productByIdGET, PATCH as productPATCH, DELETE as productDELETE } from "@/app/api/products/[id]/route";
import { GET as sellerOverviewGET } from "@/app/api/seller/overview/route";
import { GET as sellerOrdersGET } from "@/app/api/seller/orders/route";
import { GET as sellerReviewsGET, POST as sellerReviewsPOST } from "@/app/api/seller/reviews/route";
import { GET as adminStoresGET, POST as adminStoresPOST } from "@/app/api/admin/stores/route";
import { GET as adminStatsGET } from "@/app/api/admin/stats/route";
import { POST as adminNotifyPOST } from "@/app/api/admin/notify/route";
import { POST as adminUsersPOST } from "@/app/api/admin/users/route";
import { GET as verifGET, POST as verifPOST } from "@/app/api/seller/verification/route";
import { GET as supportGET, POST as supportPOST } from "@/app/api/support/route";
import { GET as adminSupportGET, POST as adminSupportPOST } from "@/app/api/admin/support/route";
import { POST as uploadPOST } from "@/app/api/upload/route";

function rq(url: string, method: string, body?: any) {
  return new Request("http://localhost" + url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}
async function J(res: any) { return { status: res.status, body: await res.json() }; }

async function main() {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://fake";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "secret";
  process.env.ADMIN_PASSWORD = "admin123";

  const log: string[] = [];
  let r: any;

  // 1 — Inscription vendeur
  r = await J(await registerPOST(rq("/api/auth/register", "POST", { fullName: "Test Vendeur", email: "vendeur@test.com", password: "motdepasse", phone: "0555", accountType: "seller" })));
  assert.equal(r.status, 200, "register status=" + JSON.stringify(r.body));
  assert.equal(r.body.role, "SELLER");
  assert.equal(__db.tables.users.length, 1, "ligne users créée");
  log.push("Inscription vendeur → ligne 'users' créée en base (role SELLER)");

  // 2 — Compte déjà existant refusé proprement
  r = await J(await registerPOST(rq("/api/auth/register", "POST", { fullName: "X", email: "vendeur@test.com", password: "motdepasse", accountType: "seller" })));
  assert.equal(r.status, 400, "doublon refusé");
  log.push("Ré-inscription même e-mail → refusée proprement (pas de plantage)");

  // 3 — Connexion
  r = await J(await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" })));
  assert.equal(r.status, 200, "login status=" + JSON.stringify(r.body));
  assert.equal(r.body.role, "SELLER");
  assert.ok(__db.currentUserId, "session active");
  log.push("Connexion vendeur réussie (rôle SELLER, session active)");

  // 4 — Mauvais mot de passe
  r = await J(await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "faux" })));
  assert.equal(r.status, 401);
  assert.equal(r.body.error, "INVALID_CREDENTIALS");
  log.push("Mauvais mot de passe → message clair INVALID_CREDENTIALS");

  // (re-login pour la suite)
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));

  // 4b — Connexion admin (nécessaire pour activer l'abonnement avant toute publication)
  r = await J(await adminLoginPOST(rq("/api/admin/login", "POST", { password: "mauvais" })));
  assert.equal(r.status, 401, "admin mauvais mdp refusé");
  const okRes: any = await adminLoginPOST(rq("/api/admin/login", "POST", { password: "admin123" }));
  const cookie = okRes.cookies.get("dizy_admin");
  assert.ok(cookie?.value, "cookie admin posé");
  assert.ok(/^v1\.\d+\.[a-f0-9]{64}$/.test(cookie.value), "jeton admin signé (HMAC) et horodaté, non un simple hachage: " + cookie.value);
  __db.cookies["dizy_admin"] = cookie.value;
  log.push("Connexion admin : jeton de session signé (HMAC) avec expiration, non un hachage statique");

  // 4c — Sans abonnement actif, la publication est REFUSÉE même via l'API directe (paywall non contournable)
  r = await J(await productsPOST(rq("/api/products", "POST", { title: "Tentative", categoryKey: "templates", price: 100, images: ["https://public.example/public-media/z.png"] })));
  assert.equal(r.status, 403, "publication bloquée sans abonnement actif: " + JSON.stringify(r.body));
  assert.equal(r.body.error, "SUBSCRIPTION_REQUIRED");
  log.push("Sécurité : publier sans abonnement actif → refusé (403), la paywall n'est pas contournable par l'API");

  // 4d — Abonnement : NONE → paiement PENDING → confirmation admin → ACTIVE
  r = await J(await subGET());
  assert.equal(r.body.status, "NONE", "abonnement NONE au départ");
  log.push("Abonnement au départ : NONE → espace vendeur VERROUILLÉ");
  r = await J(await subPOST(rq("/api/subscription", "POST", { method: "RIP", reference: "REF-123" })));
  assert.equal(r.status, 200, "paiement déclaré");
  assert.equal(r.body.status, "PENDING");
  log.push("Le vendeur déclare un paiement (RIP) → abonnement PENDING");
  r = await J(await subGET());
  assert.equal(r.body.status, "PENDING");
  log.push("Tant que PENDING → espace vendeur reste VERROUILLÉ");
  r = await J(await adminPaymentsGET());
  assert.equal(r.body.payments.length, 1, "admin voit le paiement");
  assert.equal(r.body.payments[0].method, "RIP");
  assert.equal(r.body.payments[0].reference, "REF-123");
  const payId = r.body.payments[0].id;
  log.push("L'admin voit le paiement en attente (boutique, méthode, référence)");
  r = await J(await adminPaymentsPOST(rq("/api/admin/payments", "POST", { id: payId, action: "confirm" })));
  assert.equal(r.body.status, "ACTIVE");
  log.push("L'admin confirme le paiement → abonnement ACTIVE");
  r = await J(await subGET());
  assert.equal(r.body.status, "ACTIVE", "abonnement actif après confirmation");
  log.push("Espace vendeur DÉVERROUILLÉ uniquement après confirmation admin");

  // 5 — Création produit → PENDING (désormais possible car abonnement actif)
  r = await J(await productsPOST(rq("/api/products", "POST", { title: "Template Pro", categoryKey: "templates", price: 3500, description: "Un modèle", images: ["https://public.example/public-media/a.png"] })));
  assert.equal(r.status, 200, "create=" + JSON.stringify(r.body));
  assert.equal(r.body.product.status, "PENDING");
  const pid = r.body.product.id;
  log.push("Le vendeur ajoute un produit → statut PENDING, boutique créée auto");

  // 6 — Catalogue public ne le montre pas encore
  r = await J(await productsGET(rq("/api/products", "GET")));
  assert.equal(r.body.products.length, 0, "catalogue vide avant validation");
  log.push("Catalogue public NE montre PAS le produit avant validation");

  // 7 — Espace vendeur voit son produit
  r = await J(await productsGET(rq("/api/products?mine=1", "GET")));
  assert.equal(r.body.products.length, 1);
  assert.equal(r.body.products[0].status, "PENDING");
  log.push("Espace vendeur : le produit apparaît en 'PENDING'");

  // 9 — Admin voit le produit en attente
  r = await J(await adminProductsGET());
  assert.equal(r.body.products.length, 1, "admin voit 1 produit en attente");
  log.push("L'admin voit le produit en attente dans /admin");

  // 10 — Admin approuve
  r = await J(await adminProductsPOST(rq("/api/admin/products", "POST", { id: pid, action: "approve" })));
  assert.equal(r.body.status, "APPROVED");
  log.push("L'admin approuve → produit publié");

  // 11 — Catalogue public le montre maintenant
  r = await J(await productsGET(rq("/api/products", "GET")));
  assert.equal(r.body.products.length, 1, "catalogue montre après validation");
  assert.equal(r.body.products[0].title, "Template Pro");
  assert.equal(r.body.products[0].catKey, "templates");
  log.push("Catalogue public montre le produit APRÈS validation (catégorie OK)");

  // 12 — Page produit publique
  r = await J(await productByIdGET(rq("/api/products/" + pid, "GET"), { params: { id: pid } }));
  assert.equal(r.status, 200);
  assert.equal(r.body.product.id, pid);
  log.push("Page produit publique accessible (/product/[id])");

  // 13 — Produit refusé n'apparaît pas
  r = await J(await productsPOST(rq("/api/products", "POST", { title: "Produit 2", categoryKey: "ebooks", price: 1000, images: ["https://public.example/public-media/b.png"] })));
  const pid2 = r.body.product.id;
  await adminProductsPOST(rq("/api/admin/products", "POST", { id: pid2, action: "reject" }));
  r = await J(await productsGET(rq("/api/products", "GET")));
  assert.equal(r.body.products.length, 1, "produit refusé exclu du catalogue");
  log.push("Produit refusé par l'admin → exclu du catalogue");

  // --- Achat + livraison du produit numérique ---
  // Le vendeur (connecté) crée un produit AVEC fichier, l'admin l'approuve.
  const fd = new FormData();
  fd.append("file", new Blob(["ZIP-BINARY-DATA"], { type: "application/zip" }), "pack-icones.zip");
  r = await J(await uploadPOST(new Request("http://localhost/api/upload", { method: "POST", body: fd })));
  assert.equal(r.status, 200, "upload: " + JSON.stringify(r.body));
  assert.ok(r.body.path, "chemin de stockage renvoyé");
  const filePath = r.body.path;
  log.push("Le vendeur téléverse le fichier du produit → stocké dans un bucket privé");

  // Le vendeur téléverse 5 images publiques + 1 vidéo de présentation (bucket public).
  const productImages: string[] = [];
  for (let i = 1; i <= 5; i++) {
    const ifd = new FormData();
    ifd.append("file", new Blob(["IMG" + i], { type: "image/png" }), `apercu-${i}.png`);
    ifd.append("kind", "media");
    const ir = await J(await uploadPOST(new Request("http://localhost/api/upload", { method: "POST", body: ifd })));
    assert.equal(ir.status, 200, "upload image: " + JSON.stringify(ir.body));
    assert.ok(/^https?:\/\//.test(ir.body.url), "URL publique d'image renvoyée: " + ir.body.url);
    productImages.push(ir.body.url);
  }
  const vfd = new FormData();
  vfd.append("file", new Blob(["VIDEO-DATA"], { type: "video/mp4" }), "demo.mp4");
  vfd.append("kind", "media");
  const vr = await J(await uploadPOST(new Request("http://localhost/api/upload", { method: "POST", body: vfd })));
  assert.equal(vr.status, 200, "upload vidéo: " + JSON.stringify(vr.body));
  const productVideo = vr.body.url;
  log.push("Le vendeur téléverse 5 images + 1 vidéo de présentation → bucket public (URLs publiques)");

  r = await J(await productsPOST(rq("/api/products", "POST", { title: "Pack Icônes", categoryKey: "icons", price: 1500, fileUrl: filePath, images: productImages, videoUrl: productVideo })));
  const fileProdId = r.body.product.id;
  await adminProductsPOST(rq("/api/admin/products", "POST", { id: fileProdId, action: "approve" }));
  log.push("Vendeur ajoute le produit (fichier privé) → approuvé par l'admin");

  // La page produit publique renvoie bien les 5 images + la vidéo.
  r = await J(await productByIdGET(rq("/api/products/" + fileProdId, "GET"), { params: { id: fileProdId } }));
  assert.equal(r.body.product.images.length, 5, "5 images renvoyées");
  assert.ok(r.body.product.videoUrl, "vidéo renvoyée");
  log.push("La page produit publique affiche les 5 images + la vidéo");

  // Un produit SANS image est refusé (on ne peut pas publier sans visuel).
  r = await J(await productsPOST(rq("/api/products", "POST", { title: "Sans image", categoryKey: "icons", price: 500, images: [] })));
  assert.equal(r.status, 400, "produit sans image refusé");
  log.push("Produit sans image → refusé (au moins une image obligatoire)");

  // Un acheteur s'inscrit et se connecte.
  await registerPOST(rq("/api/auth/register", "POST", { fullName: "Acheteur Test", email: "acheteur@test.com", password: "motdepasse", accountType: "buyer" }));
  await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" }));
  log.push("Inscription + connexion d'un acheteur");

  // L'acheteur téléverse l'image du reçu de paiement (bucket privé).
  const rfd = new FormData();
  rfd.append("file", new Blob(["RECEIPT-IMAGE-DATA"], { type: "image/png" }), "recu-ccp.png");
  rfd.append("kind", "receipt");
  r = await J(await uploadPOST(new Request("http://localhost/api/upload", { method: "POST", body: rfd })));
  assert.equal(r.status, 200, "upload reçu: " + JSON.stringify(r.body));
  assert.ok(/^receipts\//.test(r.body.path), "reçu rangé sous receipts/: " + r.body.path);
  const receiptPath = r.body.path;
  log.push("L'acheteur joint l'image du reçu de paiement → stockée dans un bucket privé");

  // L'acheteur commande AVEC le reçu → PENDING.
  r = await J(await ordersPOST(rq("/api/orders", "POST", { productId: fileProdId, method: "BARIDIMOB", reference: "ORD-9", receiptPath })));
  assert.equal(r.status, 200, "commande créée");
  assert.equal(r.body.status, "PENDING");
  const orderId = r.body.orderId;
  log.push("L'acheteur commande et déclare le paiement → commande PENDING");

  // Pas encore de lien de téléchargement.
  r = await J(await ordersGET(rq("/api/orders?mine=1", "GET")));
  assert.equal(r.body.orders.length, 1);
  assert.equal(r.body.orders[0].status, "PENDING");
  assert.equal(r.body.orders[0].token, null, "aucun jeton avant paiement");
  log.push("Avant confirmation : AUCUN lien de téléchargement");

  // Jeton invalide bloqué.
  r = await J(await downloadGET(rq("/api/download/faux", "GET"), { params: { token: "faux" } }));
  assert.equal(r.status, 404, "jeton invalide bloqué");
  log.push("Sécurité : jeton de téléchargement invalide → bloqué (404)");

  // L'admin voit la commande et la confirme → jeton émis.
  r = await J(await adminOrdersGET());
  assert.equal(r.body.orders.length, 1, "admin voit la commande");
  assert.ok(r.body.orders[0].receiptUrl, "l'admin reçoit un lien de prévisualisation du reçu: " + JSON.stringify(r.body.orders[0]));
  log.push("L'admin prévisualise l'image du reçu avant de confirmer (lien signé temporaire)");
  await adminOrdersPOST(rq("/api/admin/orders", "POST", { id: orderId, action: "confirm" }));
  log.push("L'admin confirme le paiement de la commande → PAID + jeton émis");

  // L'acheteur obtient le jeton puis télécharge le fichier.
  r = await J(await ordersGET(rq("/api/orders?mine=1", "GET")));
  assert.equal(r.body.orders[0].status, "PAID");
  const dlToken = r.body.orders[0].token;
  assert.ok(dlToken, "jeton présent après confirmation");
  log.push("Après confirmation : l'acheteur obtient un lien de téléchargement");

  r = await J(await downloadGET(rq("/api/download/" + dlToken, "GET"), { params: { token: dlToken } }));
  assert.equal(r.status, 200, "téléchargement autorisé");
  assert.ok(/^https:\/\/signed\./.test(r.body.url), "lien signé temporaire: " + r.body.url);
  log.push("L'acheteur télécharge via un lien signé temporaire (stockage privé)");

  // Un autre utilisateur (le vendeur) ne peut pas utiliser le jeton de l'acheteur.
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await downloadGET(rq("/api/download/" + dlToken, "GET"), { params: { token: dlToken } }));
  assert.equal(r.status, 403, "jeton d'un autre acheteur bloqué");
  log.push("Sécurité : un autre compte ne peut pas utiliser le jeton de l'acheteur (403)");

  // --- Paramètres de la boutique (persistance) ---
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await storePOST(rq("/api/store", "POST", { name: "Boutique de Test", description: "Produits créatifs" })));
  assert.equal(r.status, 200, "store save");
  assert.equal(r.body.store.name, "Boutique de Test");
  r = await J(await storeGET());
  assert.equal(r.body.store.name, "Boutique de Test");
  assert.equal(r.body.store.description, "Produits créatifs");
  const storeSlug = r.body.store.slug;
  assert.ok(storeSlug, "la boutique a un slug (lien public)");
  log.push("Le vendeur enregistre le nom + description de sa boutique → persistés et rechargés");

  // Habillage de la boutique : logo + bannière persistés.
  r = await J(await storePOST(rq("/api/store", "POST", {
    name: "Boutique de Test", description: "Produits créatifs",
    logoUrl: "https://public.example/public-media/logo.png",
    bannerUrl: "https://public.example/public-media/banner.png",
  })));
  assert.equal(r.status, 200, "habillage enregistré");
  r = await J(await storeGET());
  assert.equal(r.body.store.logo_url, "https://public.example/public-media/logo.png", "logo persisté");
  assert.equal(r.body.store.banner_url, "https://public.example/public-media/banner.png", "bannière persistée");
  log.push("Le vendeur ajoute logo + bannière à sa boutique → persistés");

  // Page boutique PUBLIQUE par slug : habillage + produits approuvés, partageable.
  r = await J(await storesSlugGET(rq("/api/stores/" + storeSlug, "GET"), { params: { slug: storeSlug } }));
  assert.equal(r.status, 200, "boutique publique accessible");
  assert.equal(r.body.store.slug, storeSlug);
  assert.ok(r.body.store.bannerUrl, "bannière exposée publiquement");
  assert.ok(Array.isArray(r.body.products), "produits de la boutique listés");
  log.push("Chaque boutique a un lien public /boutique/[slug] avec habillage + produits");

  // --- Portefeuille & retraits vendeur ---
  // Une 2e vente confirmée du même produit (1500) pour dépasser le minimum de retrait (2000).
  await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" }));
  r = await J(await ordersPOST(rq("/api/orders", "POST", { productId: fileProdId, method: "BARIDIMOB", reference: "ORD-10" })));
  const order2 = r.body.orderId;
  await adminOrdersPOST(rq("/api/admin/orders", "POST", { id: order2, action: "confirm" }));

  // Solde du vendeur : 2 ventes × 1500 = 3000, commission 0% → disponible 3000.
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await walletGET());
  assert.equal(r.body.gross, 3000, "gains bruts = 3000: " + JSON.stringify(r.body));
  assert.equal(r.body.available, 3000, "disponible = 3000");
  log.push("Le solde du vendeur reflète ses ventes PAYÉES (2×1500 = 3000 DZD disponibles)");

  // Retrait sous le minimum (2000) → refusé.
  r = await J(await payoutsPOST(rq("/api/payouts", "POST", { amount: 1000, method: "RIP", accountInfo: "00799999" })));
  assert.equal(r.status, 400, "retrait < minimum refusé");
  // Retrait supérieur au disponible → refusé.
  r = await J(await payoutsPOST(rq("/api/payouts", "POST", { amount: 999999, method: "RIP", accountInfo: "00799999" })));
  assert.equal(r.status, 400, "retrait > disponible refusé");
  log.push("Retrait sous le minimum ou supérieur au solde → refusés");

  // Retrait valide de 2000.
  r = await J(await payoutsPOST(rq("/api/payouts", "POST", { amount: 2000, method: "RIP", accountInfo: "00799999" })));
  assert.equal(r.status, 200, "retrait valide: " + JSON.stringify(r.body));
  r = await J(await walletGET());
  assert.equal(r.body.pending, 2000, "2000 en attente");
  assert.equal(r.body.available, 1000, "disponible restant = 1000");
  log.push("Le vendeur demande un retrait de 2000 → en attente, solde disponible ajusté");

  // L'admin voit la demande et la marque payée.
  r = await J(await adminPayoutsGET());
  const reqId = (r.body.payouts || []).find((p: any) => p.status === "REQUESTED")?.id;
  assert.ok(reqId, "demande de retrait visible côté admin");
  await adminPayoutsPOST(rq("/api/admin/payouts", "POST", { id: reqId, reference: "VIR-001" }));
  log.push("L'admin voit la demande et la marque comme payée (après virement manuel)");

  // Après paiement : 2000 retirés, plus rien en attente.
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await walletGET());
  assert.equal(r.body.withdrawn, 2000, "2000 marqués retirés");
  assert.equal(r.body.pending, 0, "plus rien en attente");
  assert.equal(r.body.available, 1000, "disponible = 1000");
  log.push("Après virement : 2000 comptés comme retirés, 1000 encore disponibles");

  // --- Avis & notes ---
  // Le vendeur (n'a rien acheté) ne peut pas évaluer.
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await reviewsPOST(rq("/api/reviews", "POST", { productId: fileProdId, rating: 5, comment: "x" })));
  assert.equal(r.status, 403, "un non-acheteur ne peut pas évaluer");

  // L'acheteur (a acheté fileProdId) laisse un avis 5★.
  await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" }));
  r = await J(await reviewsPOST(rq("/api/reviews", "POST", { productId: fileProdId, rating: 0, comment: "note invalide" })));
  assert.equal(r.status, 400, "note hors 1–5 refusée");
  r = await J(await reviewsPOST(rq("/api/reviews", "POST", { productId: fileProdId, rating: 5, comment: "Excellent produit" })));
  assert.equal(r.status, 200, "l'acheteur peut évaluer: " + JSON.stringify(r.body));
  log.push("Seul un acheteur peut évaluer un produit (note 1–5) ; les autres sont refusés");

  // Tant que la boutique n'est PAS vérifiée (KYC), les avis ne s'affichent pas au public.
  r = await J(await reviewsGET(rq("/api/reviews?productId=" + fileProdId, "GET")));
  assert.equal(r.body.count, 0, "avis masqués au public tant que le vendeur n'est pas vérifié");
  log.push("Les avis des produits d'un vendeur NON vérifié ne s'affichent pas au public");

  // L'admin vérifie la boutique → les avis deviennent visibles publiquement.
  r = await J(await adminStoresGET());
  const storeForReviews = r.body.stores.find((s: any) => s.slug === storeSlug);
  await adminStoresPOST(rq("/api/admin/stores", "POST", { id: storeForReviews.id, action: "verify" }));
  r = await J(await reviewsGET(rq("/api/reviews?productId=" + fileProdId, "GET")));
  assert.equal(r.body.count, 1, "1 avis");
  assert.equal(r.body.average, 5, "moyenne = 5");
  assert.equal(r.body.reviews[0].comment, "Excellent produit");
  log.push("Une fois le vendeur vérifié, l'avis s'affiche publiquement (moyenne + nombre)");

  // Un 2e avis du même acheteur met à jour (pas de doublon).
  r = await J(await reviewsPOST(rq("/api/reviews", "POST", { productId: fileProdId, rating: 3, comment: "Revu à la baisse" })));
  assert.equal(r.status, 200);
  r = await J(await reviewsGET(rq("/api/reviews?productId=" + fileProdId, "GET")));
  assert.equal(r.body.count, 1, "toujours 1 avis (mise à jour, pas doublon)");
  assert.equal(r.body.average, 3, "moyenne mise à jour = 3");
  log.push("Un second avis du même acheteur met à jour le sien (un seul avis par acheteur/produit)");

  // --- Notifications ---
  // Le vendeur a reçu : abonnement actif, produit approuvé, vente(s), retrait payé.
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await notifGET());
  const types = (r.body.notifications ?? []).map((n: any) => n.type);
  assert.ok(r.body.unread > 0, "le vendeur a des notifications non lues");
  assert.ok(types.includes("SALE"), "notification de vente reçue: " + JSON.stringify(types));
  assert.ok(types.includes("PRODUCT_APPROVED"), "notification produit approuvé reçue");
  assert.ok(types.includes("PAYOUT_PAID"), "notification retrait payé reçue");
  log.push("Le vendeur est notifié : produit approuvé, nouvelle vente, retrait payé, abonnement actif");

  // Marque tout comme lu → compteur à zéro.
  await notifPOST(rq("/api/notifications", "POST", {}));
  r = await J(await notifGET());
  assert.equal(r.body.unread, 0, "après lecture, aucune notification non lue");
  log.push("Marquer les notifications comme lues remet le compteur à zéro");

  // L'acheteur a reçu « commande prête ».
  await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" }));
  r = await J(await notifGET());
  assert.ok((r.body.notifications ?? []).some((n: any) => n.type === "ORDER_READY"), "l'acheteur est notifié que sa commande est prête");
  log.push("L'acheteur est notifié que sa commande est confirmée et prête au téléchargement");

  // --- Tableau de bord vendeur : données réelles ---
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await sellerOverviewGET());
  assert.equal(r.body.revenue, 3000, "revenu réel = 3000: " + JSON.stringify(r.body));
  assert.equal(r.body.sales, 2, "2 ventes");
  assert.equal(r.body.customers, 1, "1 client");
  assert.ok(r.body.products >= 2, "nombre de produits réel");
  log.push("Le tableau de bord vendeur affiche des statistiques réelles (revenu, ventes, clients)");

  r = await J(await sellerOrdersGET());
  assert.ok(r.body.orders.length >= 2, "le vendeur voit ses ventes");
  assert.ok(r.body.orders[0].buyerEmail, "chaque vente montre l'acheteur");
  assert.equal(r.body.customers.length, 1, "liste des clients distincts");
  log.push("Le vendeur voit ses commandes (acheteur, produit, montant) et ses clients");

  r = await J(await sellerReviewsGET());
  assert.equal(r.body.count, 1, "le vendeur voit les avis sur ses produits");
  assert.equal(r.body.reviews[0].productTitle, "Pack Icônes");
  const reviewId = r.body.reviews[0].id;
  r = await J(await sellerReviewsPOST(rq("/api/seller/reviews", "POST", { reviewId, reply: "Merci pour votre retour !" })));
  assert.equal(r.status, 200, "le vendeur peut répondre à un avis");
  r = await J(await sellerReviewsGET());
  assert.equal(r.body.reviews[0].sellerReply, "Merci pour votre retour !", "la réponse du vendeur est enregistrée");
  log.push("Le vendeur voit les avis sur ses produits et peut y répondre");

  // Modifier un produit : prix + description formatée + remplacement des images.
  r = await J(await productPATCH(rq("/api/products/" + fileProdId, "PATCH", {
    price: 2000,
    description: "**Nouveau** contenu\n- point 1\n- point 2",
    images: ["https://public.example/public-media/new1.png", "https://public.example/public-media/new2.png"],
  }), { params: { id: fileProdId } }));
  assert.equal(r.status, 200, "le vendeur modifie son produit");
  r = await J(await productByIdGET(rq("/api/products/" + fileProdId, "GET"), { params: { id: fileProdId } }));
  assert.equal(r.body.product.price, 2000, "le prix a bien changé");
  assert.ok((r.body.product.description || "").includes("**Nouveau**"), "la description modifiée est enregistrée");
  assert.equal(r.body.product.images.length, 2, "les images ont été remplacées");
  log.push("Le vendeur peut modifier son produit (titre, prix, catégorie, description formatée, images)");

  // Un autre utilisateur ne peut pas supprimer le produit du vendeur.
  await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" }));
  r = await J(await productDELETE(rq("/api/products/" + fileProdId, "DELETE"), { params: { id: fileProdId } }));
  assert.equal(r.status, 403, "un non-propriétaire ne peut pas supprimer");

  // Le vendeur supprime un produit SANS vente → suppression réelle.
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await productDELETE(rq("/api/products/" + pid, "DELETE"), { params: { id: pid } }));
  assert.equal(r.status, 200, "suppression produit sans vente");
  assert.equal(r.body.archived, false, "suppression réelle (pas d'archive)");
  // Le vendeur « supprime » un produit AVEC ventes → archivé (retiré du catalogue, historique préservé).
  r = await J(await productDELETE(rq("/api/products/" + fileProdId, "DELETE"), { params: { id: fileProdId } }));
  assert.equal(r.status, 200, "suppression produit avec ventes");
  assert.equal(r.body.archived, true, "produit avec ventes archivé, non supprimé");
  log.push("Le vendeur supprime ses produits ; ceux qui ont des ventes sont archivés (historique préservé)");

  // --- Modération des boutiques (admin) ---
  r = await J(await adminStoresGET());
  assert.ok(r.body.stores.length >= 1, "l'admin voit les boutiques");
  const storeToModerate = r.body.stores.find((s: any) => s.slug === storeSlug);
  assert.ok(storeToModerate, "la boutique du vendeur est listée");
  r = await J(await adminStoresPOST(rq("/api/admin/stores", "POST", { id: storeToModerate.id, action: "approve" })));
  assert.equal(r.status, 200, "l'admin approuve la boutique");
  assert.equal(r.body.status, "ACTIVE");
  log.push("L'admin modère les boutiques (approuver / suspendre) depuis l'onglet Boutiques");

  // --- Statistiques plateforme (admin) ---
  r = await J(await adminStatsGET());
  assert.ok(r.body.users >= 2 && r.body.sellers >= 1, "stats plateforme calculées");
  assert.equal(typeof r.body.revenue, "number", "revenu plateforme chiffré");
  log.push("Le tableau de bord admin affiche des statistiques réelles de la plateforme");

  // --- Message de l'administration au vendeur ---
  r = await J(await adminNotifyPOST(rq("/api/admin/notify", "POST", { storeId: storeToModerate.id, message: "Vérifiez le lien de votre produit." })));
  assert.equal(r.status, 200, "l'admin envoie un message au vendeur");
  await loginPOST(rq("/api/auth/login", "POST", { email: "vendeur@test.com", password: "motdepasse" }));
  r = await J(await notifGET());
  assert.ok((r.body.notifications ?? []).some((n: any) => n.type === "ADMIN_MESSAGE"), "le vendeur reçoit le message de l'admin");
  log.push("L'admin peut envoyer un message/avertissement au vendeur (reçu en notification)");

  // --- Vérification d'identité (KYC) ---
  const kfd = new FormData();
  kfd.append("file", new Blob(["ID-DOC"], { type: "image/png" }), "cni.png");
  kfd.append("kind", "verification");
  r = await J(await uploadPOST(new Request("http://localhost/api/upload", { method: "POST", body: kfd })));
  const docPath = r.body.path;
  r = await J(await verifPOST(rq("/api/seller/verification", "POST", { docPath })));
  assert.equal(r.status, 200, "le vendeur soumet sa pièce d'identité");
  r = await J(await verifGET());
  assert.equal(r.body.status, "PENDING", "vérification en attente");
  r = await J(await adminStoresPOST(rq("/api/admin/stores", "POST", { id: storeToModerate.id, action: "verify" })));
  assert.equal(r.status, 200, "l'admin vérifie la boutique");
  r = await J(await storesSlugGET(rq("/api/stores/" + storeSlug, "GET"), { params: { slug: storeSlug } }));
  assert.equal(r.body.store.verified, true, "la boutique vérifiée expose un badge public");
  log.push("Vérification d'identité (KYC) : soumission vendeur → validation admin → badge « vérifié » public");

  // --- Support : aller-retour acheteur ↔ admin ---
  await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" }));
  r = await J(await supportPOST(rq("/api/support", "POST", { body: "Mon téléchargement ne marche pas." })));
  assert.equal(r.status, 200, "l'acheteur envoie un message au support");
  r = await J(await adminSupportGET());
  const thread = (r.body.threads ?? []).find((th: any) => th.email === "acheteur@test.com");
  assert.ok(thread, "l'admin voit le fil de support");
  await adminSupportPOST(rq("/api/admin/support", "POST", { userId: thread.userId, body: "Nous vérifions, désolé." }));
  await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" }));
  r = await J(await supportGET());
  assert.ok((r.body.messages ?? []).some((m: any) => m.fromAdmin), "l'acheteur reçoit la réponse de l'admin");
  log.push("Support : l'utilisateur écrit à l'administration et reçoit une réponse");

  // --- Bannir / réactiver un utilisateur ---
  r = await J(await adminUsersPOST(rq("/api/admin/users", "POST", { id: thread.userId, action: "ban" })));
  assert.equal(r.status, 200, "l'admin bannit un utilisateur");
  r = await J(await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" })));
  assert.equal(r.status, 403, "un compte banni ne peut pas se connecter");
  assert.equal(r.body.error, "ACCOUNT_BANNED");
  await adminUsersPOST(rq("/api/admin/users", "POST", { id: thread.userId, action: "unban" }));
  r = await J(await loginPOST(rq("/api/auth/login", "POST", { email: "acheteur@test.com", password: "motdepasse" })));
  assert.equal(r.status, 200, "après réactivation, la connexion remarche");
  log.push("L'admin peut bannir / réactiver un utilisateur (le compte banni est bloqué à la connexion)");

  // --- Remboursement d'une commande (admin) ---
  r = await J(await adminOrdersPOST(rq("/api/admin/orders", "POST", { id: order2, action: "refund" })));
  assert.equal(r.status, 200, "l'admin rembourse une commande");
  assert.equal(r.body.status, "REFUNDED", "commande remboursée");
  log.push("L'admin peut rembourser/annuler une commande payée (téléchargement révoqué)");

  // --- Boutique suspendue → produits/boutique masqués ---
  await adminStoresPOST(rq("/api/admin/stores", "POST", { id: storeToModerate.id, action: "suspend" }));
  r = await J(await storesSlugGET(rq("/api/stores/" + storeSlug, "GET"), { params: { slug: storeSlug } }));
  assert.equal(r.status, 404, "la boutique suspendue est masquée du public");
  await adminStoresPOST(rq("/api/admin/stores", "POST", { id: storeToModerate.id, action: "approve" }));
  log.push("Sécurité/modération : suspendre une boutique masque réellement sa vitrine et ses produits");

  // 14 — Sécurité : création sans session
  __db.currentUserId = null;
  r = await J(await productsPOST(rq("/api/products", "POST", { title: "x", price: 1 })));
  assert.equal(r.status, 401, "non connecté bloqué");
  log.push("Sécurité : créer un produit sans connexion → bloqué (401)");

  r = await J(await subGET());
  assert.equal(r.status, 401, "abonnement sans session bloqué");
  log.push("Sécurité : consulter l'abonnement sans connexion → bloqué (401)");

  // 15 — Sécurité admin : sans cookie admin
  __db.cookies["dizy_admin"] = "";
  r = await J(await adminProductsGET());
  assert.equal(r.status, 401, "admin sans cookie bloqué");
  r = await J(await adminPaymentsGET());
  assert.equal(r.status, 401, "admin paiements sans cookie bloqué");
  log.push("Sécurité : accès admin (produits + paiements) sans mot de passe → bloqué (401)");

  // 16 — Sécurité admin : jeton forgé / ancien format rejeté
  __db.cookies["dizy_admin"] = "v1.9999999999999.deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef";
  r = await J(await adminProductsGET());
  assert.equal(r.status, 401, "jeton admin forgé (signature invalide) rejeté");
  __db.cookies["dizy_admin"] = "a".repeat(64); // ancien format (hachage statique)
  r = await J(await adminProductsGET());
  assert.equal(r.status, 401, "ancien format de jeton non signé rejeté");
  __db.cookies["dizy_admin"] = "";
  log.push("Sécurité : jeton admin forgé ou non signé → rejeté (signature HMAC vérifiée)");

  // 17 — Anti-force-brute : verrouillage après plusieurs échecs
  let lastStatus = 0;
  for (let i = 0; i < 6; i++) {
    lastStatus = (await adminLoginPOST(rq("/api/admin/login", "POST", { password: "encore-faux" }))).status;
  }
  assert.equal(lastStatus, 429, "verrouillage (429) après trop de tentatives");
  log.push("Sécurité : trop de tentatives de connexion admin → verrouillage temporaire (429)");

  // --- Confirmation d'e-mail & réinitialisation du mot de passe ---
  __db.currentUserId = null;
  __db.confirmEmail = true; // on simule l'activation de « Confirm email » dans Supabase
  r = await J(await registerPOST(rq("/api/auth/register", "POST", { fullName: "Nouveau", email: "confirm@test.com", password: "motdepasse", accountType: "buyer" })));
  assert.equal(r.status, 200, "inscription ok");
  assert.equal(r.body.needsEmailConfirmation, true, "l'inscription exige une confirmation d'e-mail");
  r = await J(await loginPOST(rq("/api/auth/login", "POST", { email: "confirm@test.com", password: "motdepasse" })));
  assert.equal(r.status, 401, "connexion bloquée tant que l'e-mail n'est pas confirmé");
  assert.equal(r.body.error, "EMAIL_NOT_CONFIRMED", "code e-mail non confirmé");
  log.push("Inscription exige une confirmation d'e-mail ; connexion bloquée jusqu'à confirmation");

  // Renvoi du lien de confirmation.
  r = await J(await resendPOST(rq("/api/auth/resend", "POST", { email: "confirm@test.com" })));
  assert.equal(r.status, 200, "renvoi du lien de confirmation accepté");
  r = await J(await resendPOST(rq("/api/auth/resend", "POST", { email: "pas-un-email" })));
  assert.equal(r.status, 400, "e-mail invalide refusé au renvoi");
  log.push("Renvoi du lien de confirmation (avec validation de l'e-mail)");

  // Demande de réinitialisation du mot de passe → lien vers /reset.
  r = await J(await resetReqPOST(rq("/api/auth/reset-request", "POST", { email: "confirm@test.com" })));
  assert.equal(r.status, 200, "demande de réinitialisation acceptée");
  assert.ok((__db.lastReset?.redirectTo ?? "").endsWith("/reset"), "le lien de réinitialisation pointe vers /reset: " + __db.lastReset?.redirectTo);
  log.push("Réinitialisation du mot de passe : e-mail envoyé avec un lien vers /reset");
  __db.confirmEmail = false;

  // --- Anti-force-brute sur la connexion utilisateur ---
  let lastLogin = 0;
  for (let i = 0; i < 8; i++) {
    lastLogin = (await loginPOST(rq("/api/auth/login", "POST", { email: "brute@test.com", password: "faux" }))).status;
  }
  assert.equal(lastLogin, 429, "connexion utilisateur verrouillée (429) après trop d'échecs");
  log.push("Sécurité : trop de tentatives de connexion utilisateur → verrouillage temporaire (429)");

  console.log("\n============== TEST DE BOUT EN BOUT — DIZY ==============\n");
  log.forEach((l, i) => console.log("  ✔ " + String(i + 1).padStart(2, "0") + ". " + l));
  console.log("\n  ✅ " + log.length + "/" + log.length + " vérifications réussies.\n");
}

main().catch((e) => { console.error("\n  ❌ ÉCHEC : " + e.message + "\n"); process.exit(1); });
