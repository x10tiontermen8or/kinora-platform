/** Single registry for client-side storage keys to prevent typos or collisions. */

export const STORAGE_KEYS = {
  theme: "kinora-theme",
  locale: "kinora-locale",
  a11y: "kinora-a11y-prefs-v1",
  sound: "kinora-ui-sound-v1",
  gigDraft: "kinora-gig-draft",
  weeklyGoal: "kinora-weekly-goal-v1",
  savedSearches: "kinora-saved-searches-v1",
  onboardingSeen: "kinora-onboarding-seen-v1",
} as const;

export function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
