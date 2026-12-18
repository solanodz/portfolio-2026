import type { Metadata } from "next";

/** Canonical origin, used by metadata, the sitemap and robots.txt. */
export const siteUrl = "https://www.solanodz.com";

/** The site's name, as shown in link previews. */
export const siteName = "Solano de Zuasnabar";

/** The X account named as author when a page is shared on X. */
export const xHandle = "@solanodzf";

/**
 * When the home, Experience and Workflow pages last changed in a way worth
 * telling search engines about. Bump it with each real content change; the
 * sitemap uses it (articles carry their own dates).
 */
export const pagesUpdatedAt = "2026-12-18";

/** The site-wide share image (app/opengraph-image.tsx). */
const siteImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Solano de Zuasnabar — AI Engineer",
};

/**
 * Metadata for a top-level page: its own title and description, a canonical
 * URL, and a link preview that names this page instead of the home page.
 * Next replaces (does not merge) the layout's `openGraph` and `twitter`
 * objects, so each page has to state the whole preview.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName,
      type: "website",
      locale: "en_US",
      images: [siteImage],
    },
    twitter: {
      card: "summary_large_image",
      creator: xHandle,
      title,
      description,
      images: [siteImage],
    },
  };
}

/** A `<script type="application/ld+json">` body, safe to inline in HTML. */
export function jsonLd(data: Record<string, unknown>) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
