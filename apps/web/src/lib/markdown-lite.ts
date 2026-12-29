/** Converts short notes into clean plain-text excerpts without HTML injection. */

export function toExcerpt(text: string, maxChars = 140): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= maxChars) return flat;
  return `${flat.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

export function estimateReadingMinutes(text: string, wordsPerMinute = 200): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / Math.max(1, wordsPerMinute)));
}
