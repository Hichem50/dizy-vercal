import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://dizy.store";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPostBySlug(decodeURIComponent(params.slug));
  if (!post) return { title: "Article introuvable" };
  const url = `${SITE}/blog/${encodeURIComponent(post.slug)}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: post.author }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
      locale: post.lang === "ar" ? "ar_DZ" : "fr_FR",
      images: [{ url: post.cover || "/og.png" }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

function fmtDate(d: string, lang: "ar" | "fr") {
  try {
    return new Date(d).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-DZ", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return d;
  }
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(decodeURIComponent(params.slug));
  if (!post) notFound();
  const ar = post.lang === "ar";
  const url = `${SITE}/blog/${encodeURIComponent(post.slug)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: post.lang === "ar" ? "ar-DZ" : "fr-DZ",
    author: { "@type": "Organization", name: post.author },
    publisher: { "@type": "Organization", name: "Dizy", logo: { "@type": "ImageObject", url: `${SITE}/favicon.svg` } },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(post.cover ? { image: [post.cover.startsWith("http") ? post.cover : `${SITE}${post.cover}`] } : {}),
    keywords: post.tags.join(", "),
  };

  return (
    <article className="artic" lang={post.lang} dir={ar ? "rtl" : "ltr"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="crumbs" aria-label="breadcrumb">
        <Link href="/">{ar ? "الرئيسية" : "Accueil"}</Link>
        <span>/</span>
        <Link href="/blog">{ar ? "المدوّنة" : "Blog"}</Link>
      </nav>

      <header className="artic-h">
        <h1>{post.title}</h1>
        <div className="artic-meta">
          <span>{post.author}</span>
          <span>·</span>
          <span>{fmtDate(post.date, post.lang)}</span>
          <span>·</span>
          <span>{post.readingMins} {ar ? "دقيقة قراءة" : "min de lecture"}</span>
        </div>
      </header>

      {post.cover ? <img className="artic-cover" src={post.cover} alt={post.title} /> : null}

      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />

      {post.tags.length ? (
        <div className="artic-tags">
          {post.tags.map((tg) => <span key={tg} className="chip">{tg}</span>)}
        </div>
      ) : null}

      <div className="artic-cta card">
        <b>{ar ? "جاهز لتبيع منتجاتك الرقمية؟" : "Prêt à vendre vos produits numériques ?"}</b>
        <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
          <Link className="btn" href="/register">{ar ? "افتح متجرك" : "Ouvrir ma boutique"}</Link>
          <Link className="btn o" href="/catalogue">{ar ? "تصفّح الكتالوج" : "Explorer le catalogue"}</Link>
        </div>
      </div>

      <p style={{ marginTop: 18 }}>
        <Link className="lk" href="/blog">← {ar ? "كل المقالات" : "Tous les articles"}</Link>
      </p>
    </article>
  );
}
