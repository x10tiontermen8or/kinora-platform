/**
 * Contracts for AI Session Summaries, Contribution Split Agreements,
 * Dispute Evidence Packs, and Huddle Rooms (LiveKit/Daily ready).
 */

export interface SessionSummary {
  exchangeId: string;
  recap: string;
  deliverables: string[];
  nextAction: string;
}

export interface ContributionSplit {
  userId: string;
  role: string;
  sharePercent: number;
}

export function validateSplitsTotal(splits: ContributionSplit[]): { valid: boolean; total: number } {
  const total = Math.round(splits.reduce((s, x) => s + x.sharePercent, 0) * 100) / 100;
  return { valid: Math.abs(total - 100) < 0.01, total };
}

export interface DisputeEvidencePack {
  exchangeId: string;
  generatedAt: string;
  confirmedSlots: string[];
  messageCount: number;
  submittedArtifactUrls: string[];
}

export function getHuddleRoomUrl(kind: "exchange" | "mission", id: string): string {
  const base = process.env.NEXT_PUBLIC_HUDDLE_BASE_URL || "https://meet.kinora.app";
  return `${base}/${kind}-${id.slice(0, 12)}`;
}
