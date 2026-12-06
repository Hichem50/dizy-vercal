import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://dizy.store";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPaths: [string, number][] = [
    ["", 1], ["/catalogue", 0.9], ["/blog", 0.8], ["/about", 0.5],
    ["/help", 0.5], ["/contact", 0.5], ["/register", 0.6], ["/login", 0.4],
    ["/terms", 0.3], ["/privacy", 0.3], ["/refund", 0.3], ["/support", 0.4],
  ];
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map(([p, priority]) => ({
    url: `${SITE}${p}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority,
  }));

  const posts: MetadataRoute.Sitemap = getAllPosts().map((p) => ({
    url: `${SITE}/blog/${encodeURIComponent(p.slug)}`,
    lastModified: p.date ? new Date(p.date) : now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...posts];
}
