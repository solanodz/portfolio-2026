// Server-side PostHog log export (OpenTelemetry OTLP over HTTP).
//
// Only the lines emitted through `logInfo` / `logWarn` below are exported. The
// app's other logging (console.*, framework output) is not routed here. To
// export more, call these helpers from the places you want to capture.
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { resourceFromAttributes } from "@opentelemetry/resources";

const SERVICE_NAME = "portfolio-2026";

type LogAttributes = Record<string, string | number | boolean>;

type LogState = { provider: LoggerProvider; logger: Logger } | null;

// Cached on globalThis so the instrumentation hook and page bundles share one exporter.
const globalForLogs = globalThis as typeof globalThis & {
  __posthogLogs?: { state: LogState };
};

function getState(): LogState {
  if (globalForLogs.__posthogLogs) return globalForLogs.__posthogLogs.state;

  // No point exporting from the build workers; they exit right after rendering.
  if (process.env.NEXT_PHASE === "phase-production-build") return null;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.POSTHOG_LOGS_HOST;
  const missing = !token
    ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
    : !host
      ? "POSTHOG_LOGS_HOST"
      : null;

  if (missing) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    globalForLogs.__posthogLogs = { state: null };
    return null;
  }

  const provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": SERVICE_NAME }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeoutMillis: 2000,
        }),
      }),
    ],
  });

  // Take the logger from our own provider, not the global `logs` API.
  const state = { provider, logger: provider.getLogger(SERVICE_NAME) };
  globalForLogs.__posthogLogs = { state };

  // Flush what is left when the process winds down. Never awaited at boot.
  process.once("beforeExit", () => {
    provider.shutdown().catch(() => {});
  });

  return state;
}

function emit(
  severityNumber: SeverityNumber,
  severityText: string,
  body: string,
  attributes?: LogAttributes,
) {
  try {
    getState()?.logger.emit({ body, severityNumber, severityText, attributes });
  } catch {
    // Logging must never break the app.
  }
}

export function logInfo(body: string, attributes?: LogAttributes) {
  emit(SeverityNumber.INFO, "INFO", body, attributes);
}

export function logWarn(body: string, attributes?: LogAttributes) {
  emit(SeverityNumber.WARN, "WARN", body, attributes);
}

/** Send buffered lines now. For short-lived invocations; errors and delays are bounded. */
export async function flushLogs() {
  try {
    await getState()?.provider.forceFlush();
  } catch {
    // Delivery problems must not fail the request.
  }
}
