/** Case-insensitive multi-field search matcher with prefix boost. */

export function scoreTextMatch(query: string, fields: readonly string[]): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const tokens = q.split(/\s+/).filter(Boolean);
  let score = 0;
  const hay = fields.join(" ").toLowerCase();
  for (const token of tokens) {
    if (!hay.includes(token)) return 0;
    score += fields.some((f) => f.toLowerCase().startsWith(token)) ? 3 : 1;
  }
  return score;
}
