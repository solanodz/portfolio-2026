"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import { ArticleIcon } from "@/app/components/article-icon";
import { trackEvent } from "@/lib/analytics";
import { Row, RowList } from "@/app/components/row";

export type BlogArticleListItem = {
  slug: string;
  title: string;
  summary: string;
  publishedLabel: string;
  keywords: string[];
  readingTimeMinutes: number;
};

type BlogArticleListProps = {
  articles: BlogArticleListItem[];
  tags: { tag: string; count: number }[];
};

function toggleTagParam(current: string[], tag: string) {
  return current.includes(tag)
    ? current.filter((item) => item !== tag)
    : [...current, tag];
}

export function BlogArticleList({ articles, tags }: BlogArticleListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedTags = useMemo(
    () => searchParams.getAll("tag"),
    [searchParams],
  );

  const setTags = useCallback(
    (nextTags: string[]) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("tag");
      for (const tag of nextTags) {
        params.append("tag", tag);
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
      trackEvent("blog_filter", {
        tags: nextTags.join(",") || "all",
      });
    },
    [pathname, router, searchParams],
  );

  const filteredArticles = useMemo(() => {
    if (selectedTags.length === 0) return articles;
    const selected = new Set(selectedTags);
    return articles.filter((article) =>
      article.keywords.some((keyword) => selected.has(keyword)),
    );
  }, [articles, selectedTags]);

  return (
    <div>
      {tags.length > 0 ? (
        <div
          role="group"
          aria-label="Filter by topic"
          className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-sm"
        >
          <button
            type="button"
            aria-pressed={selectedTags.length === 0}
            onClick={() => setTags([])}
            className="control"
          >
            All
          </button>
          {tags.map(({ tag, count }) => (
            <button
              key={tag}
              type="button"
              aria-pressed={selectedTags.includes(tag)}
              onClick={() => setTags(toggleTagParam(selectedTags, tag))}
              className="control"
            >
              {tag}
              <span className="ml-1 tabular-nums" aria-hidden>
                {count}
              </span>
              <span className="sr-only">
                , {count} article{count === 1 ? "" : "s"}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {filteredArticles.length > 0 ? (
        <RowList>
          {filteredArticles.map((article) => (
            <li key={article.slug}>
              <Row
                href={`/blog/${article.slug}`}
                title={article.title}
                meta={article.publishedLabel}
                description={article.summary}
                icon={<ArticleIcon slug={article.slug} />}
              />
            </li>
          ))}
        </RowList>
      ) : (
        <p className="text-muted">
          No articles match these topics.{" "}
          <button type="button" onClick={() => setTags([])} className="link">
            Clear filters
          </button>
        </p>
      )}
    </div>
  );
}
