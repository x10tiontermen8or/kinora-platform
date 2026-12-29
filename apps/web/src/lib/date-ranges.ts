/** Time window cutoff helpers matching CreditFlowChart and analytics filters. */

export type DateRangeKey = "7D" | "30D" | "ALL";

export function getRangeCutoffMs(range: DateRangeKey, nowMs = Date.now()): number | null {
  if (range === "7D") return nowMs - 7 * 86_400_000;
  if (range === "30D") return nowMs - 30 * 86_400_000;
  return null;
}

export function isWithinDateRange(dateStr: string, range: DateRangeKey, nowMs = Date.now()): boolean {
  const cutoff = getRangeCutoffMs(range, nowMs);
  if (cutoff === null) return true;
  const ts = Date.parse(dateStr);
  if (Number.isNaN(ts)) return true;
  return ts >= cutoff;
}
