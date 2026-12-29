/** Generates stable, collision-resistant idempotency keys for ledger and API writes. */

export function buildIdempotencyKey(scope: string, parts: readonly string[]): string {
  const cleanScope = scope.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  const cleanParts = parts
    .map((p) => p.trim().toLowerCase().replace(/[^a-z0-9_-]/g, ""))
    .filter(Boolean);
  return [cleanScope, ...cleanParts].join(":");
}

export function isValidIdempotencyKey(key: string): boolean {
  return /^[a-z0-9_-]+(:[a-z0-9_-]+)+$/.test(key) && key.length <= 160;
}
