import type { MetadataRoute } from "next";

import { getPublishedArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedArticles();

  const pages = ["", "/experience", "/workflow", "/blog"].map((path) => ({
    url: `${siteUrl}${path}`,
  }));

  const posts = articles.map((article) => ({
    url: `${siteUrl}/blog/${article.slug}`,
    lastModified: article.metadata.updatedAt ?? article.metadata.publishedAt,
  }));

  // The writing index changes whenever an article is published or updated.
  const latest = posts.map((post) => post.lastModified).sort().at(-1);
  const blog = pages.find((page) => page.url.endsWith("/blog"));
  if (blog && latest) Object.assign(blog, { lastModified: latest });

  return [...pages, ...posts];
}
