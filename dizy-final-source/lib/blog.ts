import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  lang: "ar" | "fr";
  date: string; // ISO yyyy-mm-dd
  cover: string | null;
  tags: string[];
  author: string;
  readingMins: number;
};

export type Post = PostMeta & { html: string };

function readDir(): string[] {
  try {
    return fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
}

function parse(file: string): Post | null {
  const full = path.join(BLOG_DIR, file);
  let raw: string;
  try {
    raw = fs.readFileSync(full, "utf8");
  } catch {
    return null;
  }
  const { data, content } = matter(raw);
  const slug = file.replace(/\.md$/, "");
  const lang: "ar" | "fr" = data.lang === "ar" ? "ar" : "fr";
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const readingMins = Math.max(1, Math.round(words / 200));
  const html = marked.parse(content, { async: false }) as string;
  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    lang,
    date: String(data.date ?? "").slice(0, 10),
    cover: data.cover ? String(data.cover) : null,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    author: String(data.author ?? "Dizy"),
    readingMins,
    html,
  };
}

export function getAllPosts(): PostMeta[] {
  return readDir()
    .map((f) => parse(f))
    .filter((p): p is Post => Boolean(p))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map(({ html, ...meta }) => meta);
}

export function getPostBySlug(slug: string): Post | null {
  if (!/^[\p{L}\p{N}_-]+$/u.test(slug)) return null;
  return parse(`${slug}.md`);
}
