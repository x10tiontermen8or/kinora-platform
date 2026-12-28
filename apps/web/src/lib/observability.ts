/**
 * Structured JSON observability, request-ID tracing, and optional Sentry reporter (#1).
 * Works cleanly with zero external dependencies.
 */
export function makeRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export type LogLevel = "info" | "warn" | "error";

export function logEvent(
  level: LogLevel,
  message: string,
  meta: Record<string, unknown> = {},
) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    service: "kinora-web",
    message,
    ...meta,
  };
  if (level === "error") console.error(JSON.stringify(entry));
  else if (level === "warn") console.warn(JSON.stringify(entry));
  else console.info(JSON.stringify(entry));
}

export async function reportError(
  err: unknown,
  context: Record<string, unknown> = {},
) {
  const msg = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : undefined;
  logEvent("error", msg, { ...context, stack });

  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  try {
    const parsed = new URL(dsn);
    const projectId = parsed.pathname.replace(/^\//, "");
    const envelopeUrl = `${parsed.protocol}//${parsed.host}/api/${projectId}/store/`;
    await fetch(envelopeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${parsed.username}`,
      },
      body: JSON.stringify({
        message: msg,
        platform: "node",
        level: "error",
        extra: context,
        timestamp: Date.now() / 1000,
      }),
    });
  } catch {
    // Never throw from error reporter
  }
}

export function startTimer() {
  const t0 = performance.now();
  return () => Math.round((performance.now() - t0) * 100) / 100;
}
