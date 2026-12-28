"use client";

/**
 * #20 Observability & Analytics Hook (Sentry / PostHog Ready)
 * Safe no-op in local/dev until NEXT_PUBLIC_POSTHOG_KEY / NEXT_PUBLIC_SENTRY_DSN are provided.
 */
export function trackEvent(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const hasAnalytics = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
  if (!hasAnalytics) return;

  const w = window as unknown as {
    posthog?: { capture: (name: string, props?: Record<string, unknown>) => void };
  };
  w.posthog?.capture(event, properties);
}
