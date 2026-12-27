/**
 * Deep-link parser for Expo Android app (`kinora://` & `https://kinora.app`).
 * Keeps mobile routes aligned with web App Router paths.
 */
export type MobileRoute =
  | { screen: "home" }
  | { screen: "discover"; skill?: string }
  | { screen: "exchanges"; id?: string }
  | { screen: "missions"; id?: string }
  | { screen: "profile"; username?: string }
  | { screen: "referral"; code: string };

export function parseKinoraDeepLink(rawUrl: string): MobileRoute {
  try {
    const normalized = rawUrl.replace(/^kinora:\/\//i, "https://kinora.app/");
    const parsed = new URL(normalized);
    const ref = parsed.searchParams.get("ref");
    if (ref) return { screen: "referral", code: ref.trim().toUpperCase() };

    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts[0] === "discover") {
      return { screen: "discover", skill: parsed.searchParams.get("skill") ?? undefined };
    }
    if (parts[0] === "exchanges") {
      return { screen: "exchanges", id: parts[1] };
    }
    if (parts[0] === "missions") {
      return { screen: "missions", id: parts[1] };
    }
    if (parts[0] === "u" && parts[1]) {
      return { screen: "profile", username: parts[1] };
    }
    return { screen: "home" };
  } catch {
    return { screen: "home" };
  }
}
