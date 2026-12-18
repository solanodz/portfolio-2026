import {
  getPublishedArticle,
  getPublishedArticles,
  serializeArticleAsMarkdown,
} from "@/lib/articles";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map(({ slug }) => ({ slug }));
}

/** The article as Markdown, served at /blog/<slug>.md (see next.config.ts). */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  if (!article) return new Response("Not found", { status: 404 });

  return new Response(serializeArticleAsMarkdown(article), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Search engines should keep listing the page, not this copy of it.
      Link: `<${siteUrl}/blog/${slug}>; rel="canonical"`,
    },
  });
}
