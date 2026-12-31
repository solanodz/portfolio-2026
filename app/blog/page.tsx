import type { Metadata } from "next";
import { Suspense } from "react";

import { BlogArticleList } from "@/app/components/blog-article-list";
import {
  formatArticleDate,
  getArticleTags,
  getPublishedArticles,
  getReadingTimeMinutes,
} from "@/lib/articles";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Writing — Solano de Zuasnabar",
  description:
    "Articles by Solano de Zuasnabar about AI engineering, production systems, and applied machine learning.",
  path: "/blog",
});

export default async function BlogPage() {
  const articles = await getPublishedArticles();
  const tags = getArticleTags(articles);
  const listItems = articles.map((article) => ({
    slug: article.slug,
    title: article.metadata.title,
    summary: article.metadata.summary,
    publishedLabel: formatArticleDate(article.metadata.publishedAt),
    keywords: article.metadata.keywords,
    readingTimeMinutes: getReadingTimeMinutes(article.content),
  }));

  return (
    <main
      className="enter"
      style={{ "--enter-y": "6px" } as React.CSSProperties}
    >
      <header>
        <h1 className="font-heading text-[2rem] leading-[1.12] font-semibold tracking-[-0.055em] text-text sm:text-[2.625rem]">
          Writing
        </h1>
        <p className="mt-4 text-[1.0625rem] leading-[1.6] text-muted">
          Notes on AI engineering, product systems, and the work behind taking
          prototypes into production.
        </p>
      </header>

      <section aria-label="Articles" className="mt-12">
        {articles.length > 0 ? (
          <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
            <BlogArticleList articles={listItems} tags={tags} />
          </Suspense>
        ) : (
          <p className="text-muted">No articles published yet.</p>
        )}
      </section>
    </main>
  );
}
