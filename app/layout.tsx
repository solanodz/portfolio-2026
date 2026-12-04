import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono } from "next/font/google";

import { CommandPalette } from "./components/command-palette";
import { Dock } from "./components/dock";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { ThemeProvider } from "./components/theme-provider";
import "./globals.css";
import { getPublishedArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The site's only typeface, for titles and text alike. */
const sans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

/** Code only: the monospaced cut of the same family. */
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
  // The command palette searches articles by title.
  const paletteArticles = (await getPublishedArticles()).map((article) => ({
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
          {/* The bottom padding leaves room for the floating bar. */}
          <div className="mx-auto w-full max-w-4xl px-6 pt-14 pb-30 sm:pt-20 sm:pb-34">
            <SiteHeader />
            {children}
            <SiteFooter />
          </div>
          <Dock />
          <CommandPalette articles={paletteArticles} />
        </ThemeProvider>
        {/* Vercel Web Analytics: counts page views, no cookies. Read by the portfolio board. */}
        <Analytics />
      </body>
    </html>
  );
}
