"use client";

import posthog from "posthog-js";
import NextError from "next/error";
import { useEffect } from "react";

/**
 * Catches errors in the root layout and the first render, which the route
 * error boundaries and exception autocapture can miss. Reports them to PostHog.
 */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    // global-error must include html and body tags
    <html lang="en">
      <body>
        {/* `NextError` is the default Next.js error page component */}
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
