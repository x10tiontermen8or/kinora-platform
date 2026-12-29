import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { sendDigestEmail, type DigestEmailPayload } from "@/lib/email-digest";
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
 * Processes due rows in public.job_queue (EMAIL_DIGEST, SESSION_REMINDER, ESCROW_ALERT).
 * Protected by CRON_SECRET Bearer token or authenticated admin session.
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
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401, headers: { "x-request-id": requestId } },
      );
    }
    const { data: prof } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", userData.user.id)
      .maybeSingle();
    if (!prof?.is_admin) {
      return NextResponse.json(
        { error: "Admin role or CRON_SECRET required." },
        { status: 403, headers: { "x-request-id": requestId } },
      );
    }
  }

  const body = (await req.json().catch(() => ({}))) as { previewTo?: string; limit?: number };
  const limit = Math.min(25, Math.max(1, Number(body.limit ?? 10)));

  // Optional immediate preview dispatch for testing without waiting for queued rows.
  if (body.previewTo) {
    const result = await sendDigestEmail({
      to: body.previewTo,
      subject: "KINORA Weekly Digest Preview",
    });
    return NextResponse.json({ preview: true, result }, { headers: { "x-request-id": requestId } });
  }

  const { data: jobs, error } = await supabase
    .from("job_queue")
    .select("id, job_type, payload, attempts, max_attempts")
    .eq("status", "PENDING")
    .lte("next_run_at", new Date().toISOString())
    .order("next_run_at", { ascending: true })
    .limit(limit);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500, headers: { "x-request-id": requestId } },
    );
  }

  const results: Array<{ id: string; type: string; status: string; mode?: string }> = [];

  for (const job of jobs ?? []) {
    const payload = (job.payload ?? {}) as Partial<DigestEmailPayload>;
    const attempts = Number(job.attempts ?? 0) + 1;
    const maxAttempts = Number(job.max_attempts ?? 3);

    if (
      (job.job_type === "EMAIL_DIGEST" || job.job_type === "SESSION_REMINDER" || job.job_type === "ESCROW_ALERT") &&
      payload.to
    ) {
      const sendRes = await sendDigestEmail({
        to: payload.to,
        name: payload.name,
        subject: payload.subject,
        highlights: payload.highlights,
        ctaUrl: payload.ctaUrl,
      });

      const ok = sendRes.delivered || sendRes.mode === "DRY_RUN_LOGGED";
      const nextStatus = ok ? "COMPLETED" : attempts >= maxAttempts ? "DEAD_LETTER" : "PENDING";
      await supabase
        .from("job_queue")
        .update({
          status: nextStatus,
          attempts,
          last_error: sendRes.error ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", job.id);

      results.push({ id: job.id, type: job.job_type, status: nextStatus, mode: sendRes.mode });
    } else {
      await supabase
        .from("job_queue")
        .update({
          status: "COMPLETED",
          attempts,
          last_error: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", job.id);
      results.push({ id: job.id, type: job.job_type, status: "COMPLETED", mode: "NOOP_PROCESSED" });
    }
  }

  logEvent("info", "Job queue dispatched", {
    requestId,
    processed: results.length,
    resendConfigured: Boolean(process.env.RESEND_API_KEY),
  });

  return NextResponse.json(
    {
      processed: results.length,
      emailMode: process.env.RESEND_API_KEY ? "RESEND_LIVE" : "DRY_RUN_LOGGED",
      results,
    },
    { headers: { "x-request-id": requestId } },
  );
}
