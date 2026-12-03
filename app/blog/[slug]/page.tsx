import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Link from "next/link";

import { ArticleHeader } from "@/app/components/article-header";
import { ArticleToc } from "@/app/components/article-toc";
import { Markdown } from "@/app/components/markdown";
import { RelatedArticles } from "@/app/components/related-articles";
import {
  formatArticleDate,
  formatReadingTime,
  getPublishedArticle,
  getPublishedArticles,
  getReadingTimeMinutes,
  getRelatedPublishedArticles,
  serializeArticleAsMarkdown,
} from "@/lib/articles";
import { getArticleHeadings } from "@/lib/article-headings";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = await getPublishedArticles();

  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  if (!article) {
    return {};
  }

  return {
    title: `${article.metadata.title} — Solano de Zuasnabar`,
    description: article.metadata.summary,
    keywords: article.metadata.keywords,
    openGraph: {
      title: article.metadata.title,
      description: article.metadata.summary,
      type: "article",
      publishedTime: article.metadata.publishedAt,
      modifiedTime: article.metadata.updatedAt,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = await getRelatedPublishedArticles(slug);
  const readingTimeMinutes = getReadingTimeMinutes(article.content);
  const markdown = serializeArticleAsMarkdown(article);

  const { keywords } = article.metadata;

  return (
    <main
      className="enter"
      style={{ "--enter-y": "6px" } as React.CSSProperties}
    >
      <article>
        <ArticleHeader
          title={article.metadata.title}
          summary={article.metadata.summary}
          publishedLabel={formatArticleDate(article.metadata.publishedAt)}
          updatedLabel={
            article.metadata.updatedAt
              ? `Updated ${formatArticleDate(article.metadata.updatedAt)}`
              : undefined
          }
          readingTimeLabel={formatReadingTime(readingTimeMinutes)}
          markdown={markdown}
          slug={article.slug}
        />

        <ArticleToc headings={getArticleHeadings(article.content)} />
        <Markdown content={article.content} className="mt-10" />

        {keywords.length > 0 ? (
          <p className="mt-12 text-sm text-muted">
            Filed under{" "}
            {keywords.map((keyword, index) => (
              <span key={keyword}>
                {index > 0 ? ", " : null}
                <Link
                  href={`/blog?tag=${encodeURIComponent(keyword)}`}
                  className="link"
                >
                  {keyword}
                </Link>
              </span>
            ))}
          </p>
        ) : null}
      </article>

      <RelatedArticles articles={relatedArticles} className="mt-16 sm:mt-28" />
    </main>
  );
}
