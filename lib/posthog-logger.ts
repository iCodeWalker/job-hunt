import { after } from "next/server";
import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

// Dedicated logger for PostHog Logs. Only lines emitted through logServerEvent are exported;
// the app's existing console output is untouched.
let provider: LoggerProvider | null | undefined;
let logger: Logger | null = null;

function getLogger(): Logger | null {
  if (provider !== undefined) return logger;
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (!token || !host) {
    if (process.env.NODE_ENV !== "production") {
      const missing = !token ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN" : "NEXT_PUBLIC_POSTHOG_HOST";
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    provider = null;
    return null;
  }
  provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "job-hunt" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/+$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeoutMillis: 3000,
        }),
      }),
    ],
  });
  // Take the logger from the provider we built, not the global logs API.
  logger = provider.getLogger("job-hunt-server");
  return logger;
}

type Level = "info" | "warn" | "error";

const SEVERITY: Record<Level, SeverityNumber> = {
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
};

// Emit one purpose-written line and flush after the response is sent. Never throws or blocks the caller.
export function logServerEvent(
  level: Level,
  body: string,
  attributes: Record<string, string | number | boolean | undefined> = {},
): void {
  try {
    const l = getLogger();
    if (!l || !provider) return;
    l.emit({
      body,
      severityNumber: SEVERITY[level],
      severityText: level.toUpperCase(),
      attributes,
    });
    const p = provider;
    after(async () => {
      await p.forceFlush().catch(() => {});
    });
  } catch {
    // Logging must never break the app's own work.
  }
}
