import Link from "next/link";
import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://dizy.store";

export const metadata: Metadata = {
  title: "Blog · المدوّنة",
  description:
    "Conseils et guides pour vendre et acheter des produits numériques en Algérie. نصائح وأدلّة لبيع وشراء المنتجات الرقمية في الجزائر.",
  alternates: { canonical: `${SITE}/blog` },
  openGraph: {
    type: "website",
    title: "Blog Dizy — produits numériques en Algérie",
    description: "Guides et conseils pour vendre et acheter des produits numériques en Algérie.",
    url: `${SITE}/blog`,
  },
};

function fmtDate(d: string, lang: "ar" | "fr") {
  try {
    return new Date(d).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-DZ", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return d;
  }
}

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <>
      <section className="sec-h" style={{ display: "block" }}>
        <h1 style={{ fontSize: 34 }}>Blog · المدوّنة</h1>
        <p className="k" style={{ fontSize: 15, marginTop: 8, maxWidth: 640 }}>
          Guides et conseils pour vendre et acheter des produits numériques en Algérie — نصائح وأدلّة حول المنتجات الرقمية في الجزائر.
        </p>
      </section>

      {posts.length === 0 ? (
        <p className="k">Aucun article pour l'instant · لا توجد مقالات بعد.</p>
      ) : (
        <div className="grid blog-grid">
          {posts.map((p) => (
            <article key={p.slug} className="card blog-card" lang={p.lang} dir={p.lang === "ar" ? "rtl" : "ltr"}>
              <Link href={`/blog/${encodeURIComponent(p.slug)}`} className="blog-card-l">
                <div className="blog-cover" aria-hidden>
                  {p.cover ? <img src={p.cover} alt="" loading="lazy" /> : <span className="blog-cover-ph">{p.lang === "ar" ? "مقال" : "Article"}</span>}
                  <span className="blog-lang">{p.lang.toUpperCase()}</span>
                </div>
                <div className="blog-body">
                  <h2 className="blog-t">{p.title}</h2>
                  <p className="blog-d">{p.description}</p>
                  <div className="blog-meta">
                    <span>{fmtDate(p.date, p.lang)}</span>
                    <span>·</span>
                    <span>{p.readingMins} {p.lang === "ar" ? "دقيقة قراءة" : "min de lecture"}</span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
