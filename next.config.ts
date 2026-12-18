import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PostHog ingest URLs end with a slash; without this, Next redirects them.
  skipTrailingSlashRedirect: true,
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
