import { ArticleActions } from "@/app/components/article-actions";

type ArticleHeaderProps = {
  title: string;
  summary: string;
  publishedLabel: string;
  updatedLabel?: string;
  readingTimeLabel?: string;
  markdown: string;
  slug: string;
};

export function ArticleHeader({
  title,
  summary,
  publishedLabel,
  updatedLabel,
  readingTimeLabel,
  markdown,
  slug,
}: ArticleHeaderProps) {
  const meta = [publishedLabel, updatedLabel, readingTimeLabel].filter(Boolean);

  return (
    <header>
      <h1
        id="article-title"
        className="max-w-[22ch] text-[2rem] leading-[1.12] font-semibold tracking-[-0.025em] text-balance text-text sm:text-[2.625rem]"
      >
        {title}
      </h1>
      <p className="measure mt-4 text-[1.0625rem] leading-[1.6] text-pretty text-muted">
        {summary}
      </p>
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm text-muted">
        <p className="tabular-nums">{meta.join(" · ")}</p>
        <ArticleActions markdown={markdown} slug={slug} />
      </div>
    </header>
  );
}
