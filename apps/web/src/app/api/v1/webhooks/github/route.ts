import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * #8 GitHub Proof Webhook Receiver
 * Verifies X-Hub-Signature-256 HMAC when GITHUB_WEBHOOK_SECRET is configured.
 * Automatically identifies merged PRs ready to mark mission tasks DONE.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const sigHeader = req.headers.get("x-hub-signature-256");

  if (secret) {
    const expected =
      "sha256=" +
      crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (!sigHeader || sigHeader !== expected) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }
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

    return NextResponse.json({
      received: true,
      event,
      signatureVerified: Boolean(secret),
      autoProofTriggered: mergedPr,
      artifact: mergedPr
        ? {
            repo: payload.repository?.full_name,
            title: payload.pull_request?.title,
            url: payload.pull_request?.html_url,
            author: payload.pull_request?.user?.login,
          }
        : null,
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
