import { Row, RowList } from "@/app/components/row";
import { Section } from "@/app/components/section";
import type { RelatedArticle } from "@/lib/articles";

export function RelatedArticles({
  articles,
  className,
}: {
  articles: RelatedArticle[];
  className?: string;
}) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <Section title="Related" rows className={className}>
      <RowList>
        {articles.map((article) => (
          <li key={article.slug}>
            <Row
              href={`/blog/${article.slug}`}
              title={article.metadata.title}
              description={article.metadata.summary}
            />
          </li>
        ))}
      </RowList>
    </Section>
  );
}
