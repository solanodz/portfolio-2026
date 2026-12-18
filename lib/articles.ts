import fs from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";

import { getArticleHeadings, type ArticleHeading } from "./article-headings";

export {
  formatArticleDate,
  formatReadingTime,
  getReadingTimeMinutes,
} from "./article-format";

const articlesDirectory = path.join(process.cwd(), "content", "articles");
const articleFileExtension = ".md";

export type ArticleMetadata = {
  title: string;
  summary: string;
  /** Search-result snippet, at most ~155 characters; falls back to summary. */
  description?: string;
  publishedAt: string;
  updatedAt?: string;
  keywords: string[];
  draft?: boolean;
};

export type Article = {
  slug: string;
  metadata: ArticleMetadata;
  content: string;
  headings: ArticleHeading[];
};

export type RelatedArticle = {
  slug: string;
  metadata: ArticleMetadata;
  sharedKeywords: string[];
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function parseKeywords(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseMetadata(data: Record<string, unknown>): ArticleMetadata | null {
  if (
    !isNonEmptyString(data.title) ||
    !isNonEmptyString(data.summary) ||
    !isNonEmptyString(data.publishedAt)
  ) {
    return null;
  }

  return {
    title: data.title.trim(),
    summary: data.summary.trim(),
    description: isNonEmptyString(data.description)
      ? data.description.trim()
      : undefined,
    publishedAt: data.publishedAt.trim(),
    updatedAt: isNonEmptyString(data.updatedAt)
      ? data.updatedAt.trim()
      : undefined,
    keywords: parseKeywords(data.keywords),
    draft: Boolean(data.draft),
  };
}

export function serializeArticleAsMarkdown(article: Article) {
  const { title, summary, description, publishedAt, updatedAt, keywords } =
    article.metadata;
  const frontmatter = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `summary: ${JSON.stringify(summary)}`,
  ];

  if (description) {
    frontmatter.push(`description: ${JSON.stringify(description)}`);
  }

  frontmatter.push(`publishedAt: ${JSON.stringify(publishedAt)}`);

  if (updatedAt) {
    frontmatter.push(`updatedAt: ${JSON.stringify(updatedAt)}`);
  }

  if (keywords.length > 0) {
    frontmatter.push("keywords:");
    for (const keyword of keywords) {
      frontmatter.push(`  - ${keyword}`);
    }
  }

  frontmatter.push("---", "");

  return `${frontmatter.join("\n")}${article.content}\n`;
}

export function getArticleTags(articles: Pick<Article, "metadata">[]) {
  const counts = new Map<string, number>();

  for (const article of articles) {
    for (const keyword of article.metadata.keywords) {
      counts.set(keyword, (counts.get(keyword) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0]);
    })
    .map(([tag, count]) => ({ tag, count }));
}

async function readArticleFile(filename: string): Promise<Article | null> {
  if (!filename.endsWith(articleFileExtension)) {
    return null;
  }

  const sourcePath = path.join(articlesDirectory, filename);
  const raw = await fs.readFile(sourcePath, "utf8");
  const { data, content } = matter(raw);
  const metadata = parseMetadata(data);

  if (!metadata) {
    return null;
  }

  const body = content.trim();

  return {
    slug: filename.slice(0, -articleFileExtension.length),
    metadata,
    content: body,
    headings: getArticleHeadings(body),
  };
}

export async function getAllArticles(): Promise<Article[]> {
  let entries: string[];

  try {
    entries = await fs.readdir(articlesDirectory);
  } catch {
    return [];
  }

  const articles = (
    await Promise.all(entries.map((filename) => readArticleFile(filename)))
  ).filter((article): article is Article => article !== null);

  return articles.sort((a, b) =>
    b.metadata.publishedAt.localeCompare(a.metadata.publishedAt),
  );
}

export async function getPublishedArticles(): Promise<Article[]> {
  const articles = await getAllArticles();
  return articles.filter((article) => !article.metadata.draft);
}

export async function getLatestPublishedArticles(
  limit = 3,
): Promise<Article[]> {
  const articles = await getPublishedArticles();
  return articles.slice(0, limit);
}

export async function getPublishedArticle(
  slug: string,
): Promise<Article | null> {
  const articles = await getPublishedArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

function normalizeKeyword(keyword: string) {
  return keyword.trim().toLowerCase();
}

function getKeywordDocumentFrequency(
  articles: Pick<Article, "metadata">[],
): Map<string, number> {
  const frequency = new Map<string, number>();

  for (const article of articles) {
    const seen = new Set(
      article.metadata.keywords.map(normalizeKeyword).filter(Boolean),
    );

    for (const keyword of seen) {
      frequency.set(keyword, (frequency.get(keyword) ?? 0) + 1);
    }
  }

  return frequency;
}

export function getRelatedArticles(
  currentSlug: string,
  articles: Pick<Article, "slug" | "metadata">[],
  limit = 3,
): RelatedArticle[] {
  const current = articles.find((article) => article.slug === currentSlug);

  if (!current) {
    return [];
  }

  const currentKeywords = new Set(
    current.metadata.keywords.map(normalizeKeyword).filter(Boolean),
  );
  const keywordDocumentFrequency = getKeywordDocumentFrequency(articles);
  const totalArticles = articles.length;

  const ranked = articles
    .filter((article) => article.slug !== currentSlug)
    .map((article) => {
      const sharedKeywords = article.metadata.keywords.filter((keyword) =>
        currentKeywords.has(normalizeKeyword(keyword)),
      );

      const score = sharedKeywords.reduce((total, keyword) => {
        const documentFrequency =
          keywordDocumentFrequency.get(normalizeKeyword(keyword)) ?? 1;
        const idf = Math.log((totalArticles + 1) / (documentFrequency + 1)) + 1;
        return total + idf;
      }, 0);

      return {
        slug: article.slug,
        metadata: article.metadata,
        sharedKeywords,
        score,
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return b.metadata.publishedAt.localeCompare(a.metadata.publishedAt);
    });

  const withOverlap = ranked.filter((article) => article.score > 0);
  const selected =
    withOverlap.length > 0
      ? withOverlap.slice(0, limit)
      : ranked.slice(0, limit);

  return selected.map(({ slug, metadata, sharedKeywords }) => ({
    slug,
    metadata,
    sharedKeywords:
      sharedKeywords.length > 0
        ? sharedKeywords
        : metadata.keywords.slice(0, 3),
  }));
}

export async function getRelatedPublishedArticles(
  slug: string,
  limit = 3,
): Promise<RelatedArticle[]> {
  const articles = await getPublishedArticles();
  return getRelatedArticles(slug, articles, limit);
}
