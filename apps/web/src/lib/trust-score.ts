/** Computes consistent reliability tiers from completed swaps and score. */

export type TrustTier = "NEWCOMER" | "VERIFIED" | "TRUSTED" | "ANCHOR";

export function resolveTrustTier(completedSwaps: number, reliabilityPct: number): TrustTier {
  if (completedSwaps >= 15 && reliabilityPct >= 95) return "ANCHOR";
  if (completedSwaps >= 6 && reliabilityPct >= 88) return "TRUSTED";
  if (completedSwaps >= 1 && reliabilityPct >= 75) return "VERIFIED";
  return "NEWCOMER";
}

export function trustTierLabel(tier: TrustTier): string {
  const map: Record<TrustTier, string> = {
    NEWCOMER: "New Builder",
    VERIFIED: "Verified Swapper",
    TRUSTED: "Trusted Collaborator",
    ANCHOR: "Community Anchor",
  };
  return map[tier];
}
