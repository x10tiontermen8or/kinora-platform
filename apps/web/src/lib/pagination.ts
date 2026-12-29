/** Bounds pagination inputs to prevent oversized Postgres queries. */

export interface PageWindow {
  page: number;
  limit: number;
  offset: number;
}

export function clampPagination(rawPage?: number, rawLimit?: number, maxLimit = 100): PageWindow {
  const page = Number.isFinite(rawPage) && (rawPage ?? 1) >= 1 ? Math.floor(rawPage!) : 1;
  const fallbackLimit = 20;
  const raw = Number.isFinite(rawLimit) && (rawLimit ?? fallbackLimit) >= 1 ? Math.floor(rawLimit!) : fallbackLimit;
  const limit = Math.min(maxLimit, raw);
  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
}

export function totalPages(totalItems: number, limit: number): number {
  if (totalItems <= 0 || limit <= 0) return 1;
  return Math.ceil(totalItems / limit);
}
