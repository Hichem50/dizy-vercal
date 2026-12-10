// Vérification Cloudflare Turnstile côté serveur.
// Désactivé (laisse passer) tant que TURNSTILE_SECRET n'est pas défini → rien ne casse
// avant la configuration. Une fois le secret posé sur Vercel, le captcha devient obligatoire.
export function captchaEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET);
}

export async function verifyCaptcha(token: string, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) return true; // non configuré → on n'exige pas de captcha
  if (!token) return false;
  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token);
    if (ip && ip !== "unknown") form.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const data = await r.json().catch(() => null);
    return Boolean(data && data.success === true);
  } catch {
    // En cas de panne réseau du vérificateur, on refuse par prudence (fail-closed).
    return false;
  }
}
