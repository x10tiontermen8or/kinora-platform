import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { logEvent, makeRequestId, startTimer } from "@/lib/observability";
import { checkRateLimitAsync, clientKeyFromRequest } from "@/lib/rate-limit";

const seenEvents = new Map<string, number>();
const MAX_SKEW_SEC = 300; // 5-minute replay window

function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Hardened Razorpay Escrow Webhook (#9).
 * Uses constant-time HMAC-SHA256 comparison, timestamp skew validation,
 * replay deduplication (x-razorpay-event-id), rate limiting, and request tracing.
 */
export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? makeRequestId();
  const elapsed = startTimer();
  const rl = await checkRateLimitAsync(clientKeyFromRequest(req, "wh-rzp"), 120, 60);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429, headers: { "x-request-id": requestId } });
  }

  const rawBody = await req.text();
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  const eventId = req.headers.get("x-razorpay-event-id") ?? "";
  const tsHeader = req.headers.get("x-razorpay-timestamp");

  if (tsHeader) {
    const ts = Number(tsHeader);
    if (Number.isFinite(ts) && Math.abs(Date.now() / 1000 - ts) > MAX_SKEW_SEC) {
      logEvent("warn", "Razorpay webhook rejected (timestamp skew)", { requestId, eventId });
      return NextResponse.json({ error: "Stale webhook timestamp." }, { status: 400, headers: { "x-request-id": requestId } });
    }
  }

  if (secret) {
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (!sig || !timingSafeEqualHex(sig, expected)) {
      logEvent("warn", "Razorpay webhook invalid signature", { requestId, eventId });
      return NextResponse.json({ error: "Invalid Razorpay signature." }, { status: 401, headers: { "x-request-id": requestId } });
    }
  }

  if (eventId) {
    const now = Date.now();
    if (seenEvents.size > 2000) {
      for (const [k, exp] of seenEvents.entries()) if (exp <= now) seenEvents.delete(k);
    }
    if (seenEvents.has(eventId)) {
      return NextResponse.json({ received: true, duplicate: true }, { headers: { "x-request-id": requestId } });
    }
    seenEvents.set(eventId, now + 3600_000);
  }

  try {
    const payload = JSON.parse(rawBody || "{}") as { event?: string };
    logEvent("info", "Razorpay webhook processed", { requestId, event: payload.event, latencyMs: elapsed() });
    return NextResponse.json(
      {
        received: true,
        event: payload.event ?? "unknown",
        signatureVerified: Boolean(secret),
        timingSafe: true,
        mode: secret ? "LIVE_VERIFIED" : "SANDBOX_NO_SECRET",
      },
      { headers: { "x-request-id": requestId } },
    );
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400, headers: { "x-request-id": requestId } });
  }
}
