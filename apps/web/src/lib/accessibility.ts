/** Browser-safe accessibility helpers respecting user motion and contrast preferences. */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.getAttribute("data-motion") === "reduced") return true;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export function buildProgressAriaProps(value: number, max = 100, label = "Progress") {
  const clamped = Math.max(0, Math.min(max, value));
  return {
    role: "progressbar" as const,
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": max,
    "aria-valuenow": Math.round(clamped),
  };
}
