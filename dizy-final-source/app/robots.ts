import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://dizy.store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/api/", "/account", "/notifications", "/library", "/checkout"],
    },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
