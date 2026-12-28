/**
 * Deterministic Feature Flag evaluator (#2).
 * Hashes flagKey + userId into [0, 99] so rollouts stay sticky per user.
 */
export interface FeatureFlagRow {
  key: string;
  enabled: boolean;
  rollout_pct: number;
  description?: string;
}

export const DEFAULT_FLAGS: Record<string, boolean> = {
  paid_escrow_live: true,
  circular_loops_v2: true,
  live_room_webrtc: true,
  semantic_search: true,
  referral_payouts: true,
};

function bucketFor(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 100;
}

export function evaluateFlag(flag: FeatureFlagRow, userId?: string | null): boolean {
  if (!flag.enabled) return false;
  if (flag.rollout_pct >= 100) return true;
  if (flag.rollout_pct <= 0) return false;
  return bucketFor(`${flag.key}:${userId ?? "anon"}`) < flag.rollout_pct;
}
