import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { logEvent, makeRequestId, startTimer } from "@/lib/observability";
import { checkRateLimitAsync, clientKeyFromRequest } from "@/lib/rate-limit";

const seenDeliveries = new Map<string, number>();

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Hardened GitHub Proof Webhook Receiver (#9).
 * Uses constant-time HMAC-SHA256 verification, X-GitHub-Delivery replay protection,
 * rate limiting, and structured request-ID tracing.
 */
export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? makeRequestId();
  const elapsed = startTimer();
  const rl = await checkRateLimitAsync(clientKeyFromRequest(req, "wh-gh"), 120, 60);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429, headers: { "x-request-id": requestId } });
  }

  const rawBody = await req.text();
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const sigHeader = req.headers.get("x-hub-signature-256") ?? "";
  const deliveryId = req.headers.get("x-github-delivery") ?? "";

  if (secret) {
    const expected = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (!sigHeader || !timingSafeEqualStr(sigHeader, expected)) {
      logEvent("warn", "GitHub webhook invalid signature", { requestId, deliveryId });
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401, headers: { "x-request-id": requestId } });
    }
  }

  if (deliveryId) {
    const now = Date.now();
    if (seenDeliveries.size > 2000) {
      for (const [k, exp] of seenDeliveries.entries()) if (exp <= now) seenDeliveries.delete(k);
    }
    if (seenDeliveries.has(deliveryId)) {
      return NextResponse.json({ received: true, duplicate: true }, { headers: { "x-request-id": requestId } });
    }
    seenDeliveries.set(deliveryId, now + 3600_000);
  }

  try {
    const event = req.headers.get("x-github-event") ?? "ping";
    const payload = JSON.parse(rawBody || "{}") as {
      action?: string;
      pull_request?: { title?: string; html_url?: string; merged?: boolean; user?: { login?: string } };
      repository?: { full_name?: string };
    };

    const mergedPr =
      event === "pull_request" &&
      payload.action === "closed" &&
      Boolean(payload.pull_request?.merged);

    logEvent("info", "GitHub webhook processed", { requestId, event, mergedPr, latencyMs: elapsed() });

    return NextResponse.json(
      {
        received: true,
        event,
        signatureVerified: Boolean(secret),
        timingSafe: true,
        autoProofTriggered: mergedPr,
        artifact: mergedPr
          ? {
              repo: payload.repository?.full_name,
              title: payload.pull_request?.title,
              url: payload.pull_request?.html_url,
              author: payload.pull_request?.user?.login,
            }
          : null,
      },
      { headers: { "x-request-id": requestId } },
    );
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400, headers: { "x-request-id": requestId } });
  }
}
