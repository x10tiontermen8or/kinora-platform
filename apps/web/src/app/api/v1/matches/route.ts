import { NextResponse } from "next/server";
import { findCircularMatches, rankMatches } from "@kinora/matching";
import { CANDIDATE_PROFILES, CURRENT_USER } from "@/lib/mock-data";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "matches"), 60, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const hub = searchParams.get("hub")?.trim().toLowerCase();

  const pool =
    hub && hub !== "all" && hub !== "all hubs"
      ? CANDIDATE_PROFILES.filter((p) => p.location.toLowerCase().includes(hub))
      : CANDIDATE_PROFILES;

  return NextResponse.json({
    matches: rankMatches(CURRENT_USER, pool),
    circularMatches: findCircularMatches(CURRENT_USER, CANDIDATE_PROFILES),
  });
}
