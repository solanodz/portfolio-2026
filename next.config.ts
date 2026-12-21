import type { NextConfig } from "next";

/** Old article slug, and the current article that replaces it (if any). */
const retiredArticles: [string, string | null][] = [
  ["llm-evaluation-practice", "evaluating-llm-features"],
  ["llm-evaluation-in-practice-beyond-mmlu", "evaluating-llm-features"],
  ["agentic-ai-production-failures", "shipping-ai-systems"],
  ["mcp-servers-intro", null],
  ["mcp-servers-production", null],
  ["reliable-mcp-servers-production", null],
  ["ai-observability-guide", null],
  ["observability-for-ai-systems", null],
  ["rag-pipeline-problems", null],
  ["rag-is-not-enough-pipeline-problems", null],
  ["how-ai-tools-work", null],
];

const nextConfig: NextConfig = {
  // PostHog ingest URLs end with a slash; without this, Next redirects them.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      // Articles from the June 2026 blog, removed in August. Google still
      // has them, so each one goes to the closest article that exists now,
      // or to the writing index when none covers the same ground.
      ...retiredArticles.map(([slug, to]) => ({
        source: `/blog/${slug}`,
        destination: to ? `/blog/${to}` : "/blog",
        permanent: true,
      })),
    ];
  },
  async rewrites() {
    return [
      // Every article has a plain Markdown twin for agents.
      {
        source: "/blog/:slug([\\w-]+)\\.md",
        destination: "/blog/:slug/markdown",
      },
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
};

export default nextConfig;
