export async function register() {
  // The OpenTelemetry log exporter is Node-only; keep it out of the edge bundle.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { logInfo } = await import("./lib/posthog-logs");
    // Fire and forget: the batch processor sends in the background.
    logInfo("server_started", {
      runtime: "nodejs",
      environment: process.env.NODE_ENV ?? "unknown",
    });
  }
}
