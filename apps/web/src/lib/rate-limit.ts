/**
 * Sliding-window rate limiter (#3).
 * - `checkRateLimit` / `getClientKey`: fast synchronous in-memory API (keeps existing v1 routes compatible).
 * - `checkRateLimitAsync` / `clientKeyFromRequest`: Upstash Redis REST backend when configured, with memory fallback.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, Bucket>();

export interface SyncRateLimitResult {
  ok: boolean;
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
  backend: "upstash" | "memory";
}

function checkMemory(key: string, limit: number, windowMs: number): SyncRateLimitResult {
  const now = Date.now();
  if (memoryBuckets.size > 5000) {
    for (const [k, b] of memoryBuckets.entries()) {
      if (b.resetAt <= now) memoryBuckets.delete(k);
    }
  }
  const existing = memoryBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    memoryBuckets.set(key, { count: 1, resetAt });
    return { ok: true, allowed: true, remaining: limit - 1, limit, resetAt, backend: "memory" };
  }
  existing.count += 1;
  const ok = existing.count <= limit;
  return {
    ok,
    allowed: ok,
    remaining: Math.max(0, limit - existing.count),
    limit,
    resetAt: existing.resetAt,
    backend: "memory",
  };
}

export function checkRateLimit(key: string, limit = 60, windowMs = 60_000): SyncRateLimitResult {
  // Accept window in seconds if caller passes a small integer <= 3600? Keep ms contract matching existing routes.
  return checkMemory(key, limit, windowMs);
}

export async function checkRateLimitAsync(
  key: string,
  limit = 60,
  windowSec = 60,
): Promise<SyncRateLimitResult> {
  const now = Date.now();
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const bucketKey = `kinora:rl:${key}:${Math.floor(now / (windowSec * 1000))}`;
      const res = await fetch(`${upstashUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", bucketKey],
          ["EXPIRE", bucketKey, String(windowSec + 5)],
        ]),
      });
      if (res.ok) {
        const json = (await res.json()) as Array<{ result?: number }>;
        const count = Number(json[0]?.result ?? 1);
        const ok = count <= limit;
        return {
          ok,
          allowed: ok,
          remaining: Math.max(0, limit - count),
          limit,
          resetAt: (Math.floor(now / (windowSec * 1000)) + 1) * windowSec * 1000,
          backend: "upstash",
        };
      }
    } catch {
      // Fall through cleanly to local memory window
    }
  }

  return checkMemory(key, limit, windowSec * 1000);
}

export function clientKeyFromRequest(req: Request, scope = "api"): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip")?.trim();
  const ip = fwd || realIp || "local";
  return `${scope}:${ip}`;
}

export function getClientKey(req: Request, scope = "api"): string {
  return clientKeyFromRequest(req, scope);
}
