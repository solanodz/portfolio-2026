import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono } from "next/font/google";

import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { ThemeToggle } from "./components/theme-toggle";
import { ThemeProvider } from "./components/theme-provider";
import "./globals.css";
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
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(sans.variable, mono.variable)}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>
          {/* Pinned top right on every page, opposite the name. */}
          <ThemeToggle className="fixed top-4 right-4 z-20 bg-bg/80 backdrop-blur-sm sm:top-6 sm:right-6 lg:top-[1.625rem] lg:right-6" />
          <div className="mx-auto w-full max-w-3xl px-6 pt-14 pb-12 sm:pt-20 sm:pb-16">
            <SiteHeader />
            {children}
            <SiteFooter />
          </div>
        </ThemeProvider>
        {/* Vercel Web Analytics: counts page views, no cookies. Read by the portfolio board. */}
        <Analytics />
      </body>
    </html>
  );
}
