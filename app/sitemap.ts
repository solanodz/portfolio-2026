import type { MetadataRoute } from "next";

import { getPublishedArticles } from "@/lib/articles";
import { pagesUpdatedAt, siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedArticles();

  const posts = articles.map((article) => ({
    url: `${siteUrl}/blog/${article.slug}`,
    lastModified: article.metadata.updatedAt ?? article.metadata.publishedAt,
  }));

  // The writing index changes whenever an article is published or updated;
  // the home page also lists the latest one, so it takes the newer date.
  const latest =
    posts
      .map((post) => post.lastModified)
      .sort()
      .at(-1) ?? pagesUpdatedAt;
  const home = latest > pagesUpdatedAt ? latest : pagesUpdatedAt;

  const pages = [
    { url: siteUrl, lastModified: home },
    { url: `${siteUrl}/experience`, lastModified: pagesUpdatedAt },
    { url: `${siteUrl}/workflow`, lastModified: pagesUpdatedAt },
    { url: `${siteUrl}/blog`, lastModified: latest },
  ];

  return [...pages, ...posts];
}
