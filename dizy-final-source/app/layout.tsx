import type { Metadata } from "next";
import "./globals.css";
import { defaultLocale, dir } from "@/lib/i18n";
import { LangProvider } from "@/components/LangProvider";
import { CookieConsent } from "@/components/CookieConsent";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://dizy.store";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Dizy — Marketplace de produits numériques",
    template: "%s · Dizy",
  },
  description: "Achetez et vendez des produits numériques en Algérie : modèles, e-books, cours, icônes et plus. Paiement local (CCP, BaridiMob, RIP).",
  keywords: ["produits numériques", "Algérie", "marketplace", "منتجات رقمية", "الجزائر", "dizy"],
  applicationName: "Dizy",
  openGraph: {
    type: "website",
    siteName: "Dizy",
    title: "Dizy — Marketplace de produits numériques en Algérie",
    description: "Achetez et vendez des produits numériques en Algérie. Paiement local, livraison instantanée.",
    url: SITE_URL,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Dizy — produits numériques, paiement local en Algérie" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dizy — Marketplace de produits numériques",
    description: "Achetez et vendez des produits numériques en Algérie.",
    images: ["/og.png"],
  },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={defaultLocale} dir={dir(defaultLocale)}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try{var fs=localStorage.getItem('dizy_fs');if(fs&&fs!=='normal')document.documentElement.dataset.fs=fs;}catch(e){}" }} />
        <LangProvider>{children}<CookieConsent /></LangProvider>
      </body>
    </html>
  );
}
