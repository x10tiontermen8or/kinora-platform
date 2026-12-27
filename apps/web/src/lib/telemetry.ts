/**
 * Vendor-agnostic observability & product analytics wrapper.
 * Safely no-ops until NEXT_PUBLIC_SENTRY_DSN / NEXT_PUBLIC_POSTHOG_KEY are configured.
 */

export function trackEvent(name: string, props?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV === "development") {
    console.debug("[telemetry]", name, props ?? {});
  }
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (posthogKey && "posthog" in window) {
    const ph = (window as unknown as { posthog?: { capture: (n: string, p?: unknown) => void } }).posthog;
    ph?.capture(name, props);
  }
}

export function captureError(error: unknown, context?: Record<string, string>) {
  console.error("[error]", error, context ?? {});
  // Hook Sentry.captureException(error, { extra: context }) once @sentry/nextjs is enabled with DSN.
}
