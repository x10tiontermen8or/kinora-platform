import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Hybrid Full-Text Search + Keyset Pagination endpoint (#11, #12).
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const kind = searchParams.get("kind") ?? "ALL";
  const cursor = searchParams.get("cursor") || null;
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 12)));

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ items: [], nextCursor: null });
  }

  const { data, error } = await supabase.rpc("search_opportunities", {
    p_query: q,
    p_kind: kind,
    p_cursor: cursor,
    p_limit: limit,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const items = (data ?? []) as Array<{ created_at: string }>;
  const nextCursor = items.length === limit ? items[items.length - 1].created_at : null;

  return NextResponse.json(
    { items, nextCursor },
    { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=45" } },
  );
}
