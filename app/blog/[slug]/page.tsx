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
import { jsonLd, siteName, siteUrl, xHandle } from "@/lib/site";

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

  const { title, summary, keywords, publishedAt, updatedAt } = article.metadata;
  const description = article.metadata.description ?? summary;
  const path = `/blog/${slug}`;
  // Search results cut titles past ~60 characters, so the name only goes
  // after the article's title when both fit.
  const fullTitle = `${title} — ${siteName}`;
  const pageTitle = fullTitle.length <= 60 ? fullTitle : title;

  // The share image comes from ./opengraph-image.tsx, which Next adds to
  // both the Open Graph and the Twitter tags.
  return {
    title: pageTitle,
    description,
    keywords,
    authors: [{ name: siteName, url: siteUrl }],
    alternates: {
      canonical: path,
      types: { "text/markdown": `${path}.md` },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName,
      locale: "en_US",
      type: "article",
      publishedTime: publishedAt,
      modifiedTime: updatedAt ?? publishedAt,
      authors: [siteUrl],
      tags: keywords,
    },
    twitter: {
      card: "summary_large_image",
      creator: xHandle,
      title,
      description,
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
  const url = `${siteUrl}/blog/${article.slug}`;
  const postingLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.metadata.title,
    description: article.metadata.description ?? article.metadata.summary,
    datePublished: article.metadata.publishedAt,
    dateModified: article.metadata.updatedAt ?? article.metadata.publishedAt,
    author: {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: siteName,
      url: siteUrl,
    },
    publisher: { "@id": `${siteUrl}/#person` },
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    keywords: keywords.join(", "),
    inLanguage: "en",
  };

  return (
    <main
      className="enter"
      style={{ "--enter-y": "6px" } as React.CSSProperties}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(postingLd)}
      />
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
