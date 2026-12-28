import { NextRequest, NextResponse } from "next/server";
import { findNWaysCircularMatches } from "@kinora/matching";
import { CANDIDATE_PROFILES, CURRENT_USER } from "@/lib/mock-data";

/**
 * #5 Automated 3-, 4-, and 5-Way Swap Cycle Orchestrator Endpoint
 * Computes deduplicated skill loops and assigns a 48h acceptance TTL per cycle.
 */
export async function GET(req: NextRequest) {
  const maxLenParam = Number(req.nextUrl.searchParams.get("maxLength") ?? "4");
  const maxLength = Math.max(3, Math.min(5, Number.isFinite(maxLenParam) ? maxLenParam : 4));

  const cycles = findNWaysCircularMatches(CURRENT_USER, CANDIDATE_PROFILES, maxLength);
  const expiresAt = new Date(Date.now() + 48 * 3600 * 1000).toISOString();

  return NextResponse.json({
    orchestrator: "kinora-nway-v2",
    maxCycleLength: maxLength,
    acceptanceTtlHours: 48,
    expiresAt,
    totalFound: cycles.length,
    cycles: cycles.map((c) => ({
      ...c,
      expiresAt,
      escrowPolicy: "LOCK_ONLY_AFTER_ALL_ACCEPT",
      fallback: "1:1_OR_CREDIT_SWAP",
    })),
  });
}
