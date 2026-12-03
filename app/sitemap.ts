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

  return [...pages, ...posts];
}
