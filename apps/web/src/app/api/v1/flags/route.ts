import { NextResponse } from "next/server";
import { DEFAULT_FLAGS, evaluateFlag, type FeatureFlagRow } from "@/lib/feature-flags";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ flags: DEFAULT_FLAGS, source: "defaults" });
  }

  const [{ data: userData }, { data: rows, error }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("feature_flags").select("key, enabled, rollout_pct, description"),
  ]);

  if (error || !rows) {
    return NextResponse.json({ flags: DEFAULT_FLAGS, source: "defaults" });
  }

  const evaluated: Record<string, boolean> = { ...DEFAULT_FLAGS };
  for (const r of rows as FeatureFlagRow[]) {
    evaluated[r.key] = evaluateFlag(r, userData.user?.id ?? null);
  }

  return NextResponse.json(
    { flags: evaluated, source: "supabase" },
    { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } },
  );
}
