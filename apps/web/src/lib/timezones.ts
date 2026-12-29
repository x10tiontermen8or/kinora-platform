/** Calculates overlapping working hours across UTC offsets cleanly. */

export function shiftHour(hourUtc: number, offsetHours: number): number {
  return ((hourUtc + offsetHours) % 24 + 24) % 24;
}

export function computeHourOverlap(
  rangeA: readonly [number, number],
  rangeB: readonly [number, number],
): number {
  const start = Math.max(rangeA[0], rangeB[0]);
  const end = Math.min(rangeA[1], rangeB[1]);
  return Math.max(0, end - start);
}

export function formatUtcOffsetLabel(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m > 0 ? `:${String(m).padStart(2, "0")}` : ""}`;
}
