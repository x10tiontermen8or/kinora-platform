/**
 * Privacy-safe client funnel telemetry helper (#14).
 * Never sends emails, tokens, or PII — strictly allow-listed event names + route.
 */
export type TelemetryEventName =
  | "page_view"
  | "signup_started"
  | "onboarding_done"
  | "match_clicked"
  | "swap_proposed"
  | "swap_completed"
  | "room_joined"
  | "gig_viewed"
  | "escrow_created"
  | "theme_toggled"
  | "language_changed";

function getAnonSessionId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    let id = sessionStorage.getItem("kinora-anon-sid");
    if (!id) {
      id = `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem("kinora-anon-sid", id);
    }
    return id;
  } catch {
    return undefined;
  }
}

export function trackEvent(
  event: TelemetryEventName,
  props: Record<string, string | number | boolean> = {},
) {
  if (typeof window === "undefined") return;
  const payload = JSON.stringify({
    event,
    route: window.location.pathname,
    props,
    sessionAnonId: getAnonSessionId(),
  });
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/v1/telemetry", blob);
      return;
    }
    void fetch("/api/v1/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Telemetry must never break user flows
  }
}
