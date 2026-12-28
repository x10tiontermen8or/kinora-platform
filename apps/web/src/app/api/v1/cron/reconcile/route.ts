import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { logEvent, makeRequestId } from "@/lib/observability";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function safeCompare(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

/**
 * Scheduled reconciliation & anti-sybil scan endpoint (#5, #6, #7).
 * Protected by CRON_SECRET header (Authorization: Bearer <CRON_SECRET>) or authenticated admin session.
 */
export async function POST(req: NextRequest) {
  const requestId = makeRequestId();
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization") ?? "";
  const hasValidCron = Boolean(cronSecret && safeCompare(authHeader, `Bearer ${cronSecret}`));

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  if (!hasValidCron) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: { "x-request-id": requestId } });
    }
  }

  const [recRes, sybilRes] = await Promise.all([
    supabase.rpc("reconcile_credit_ledger"),
    supabase.rpc("run_anti_sybil_scan"),
  ]);

  if (recRes.error) {
    return NextResponse.json({ error: recRes.error.message }, { status: 403, headers: { "x-request-id": requestId } });
  }

  logEvent("info", "Ledger reconciliation & anti-sybil scan completed", {
    requestId,
    reconciliation: recRes.data,
    antiSybil: sybilRes.data ?? null,
  });

  return NextResponse.json(
    { reconciliation: recRes.data, antiSybil: sybilRes.data ?? null },
    { headers: { "x-request-id": requestId } },
  );
}
