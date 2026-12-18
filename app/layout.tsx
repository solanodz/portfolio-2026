import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist_Mono, Inter } from "next/font/google";

import { CommandPalette } from "./components/command-palette";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { SiteNav } from "./components/site-nav";
import { ThemeProvider } from "./components/theme-provider";
import "./globals.css";
import { formatArticleDate } from "@/lib/article-format";
import { getPublishedArticles } from "@/lib/articles";
import { siteUrl, xHandle } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Titles and text alike. */
const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/** Code only. */
const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Solano de Zuasnabar — AI Engineer",
  description:
    "AI Engineer & Data Scientist building production-grade AI systems: LLM backends, RAG pipelines, multimodal search and automation.",
  authors: [{ name: "Solano de Zuasnabar" }],
  keywords: [
    "AI Engineer",
    "Data Scientist",
    "LLM",
    "RAG",
    "Python",
    "Machine Learning",
  ],
  openGraph: {
    title: "Solano de Zuasnabar — AI Engineer",
    description:
      "Building production-grade AI systems: LLM backends, RAG pipelines, multimodal search and automation.",
    url: siteUrl,
    siteName: "Solano de Zuasnabar",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: xHandle,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#08090a" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Newest first. The command palette searches them by title; the home
  // intro links the newest one.
  const articles = await getPublishedArticles();
  const paletteArticles = articles.map((article) => ({
    slug: article.slug,
    title: article.metadata.title,
  }));

  return (
    <html
      lang="en"
      className={cn(sans.variable, mono.variable)}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>
          {/* One width for the whole site: a 43.5rem column plus the side padding.
              In rem, not ch, so it doesn't change with the typeface. */}
          <div className="mx-auto w-full max-w-[46.5rem] px-6 pt-14 pb-16 sm:pt-20 sm:pb-20">
            <SiteNav />
            <SiteHeader
              latest={
                articles[0] && {
                  slug: articles[0].slug,
                  title: articles[0].metadata.title,
                  date: formatArticleDate(articles[0].metadata.publishedAt),
                }
              }
            />
            {children}
            <SiteFooter />
          </div>
          <CommandPalette articles={paletteArticles} />
        </ThemeProvider>
        {/* Vercel Web Analytics page views. PostHog (instrumentation-client) holds sessions. */}
        <Analytics />
      </body>
    </html>
  );
}
