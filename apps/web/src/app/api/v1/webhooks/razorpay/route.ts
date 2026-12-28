import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * #16 Razorpay Escrow Webhook Verification Endpoint
 * Validates HMAC-SHA256 x-razorpay-signature using RAZORPAY_WEBHOOK_SECRET.
 * Strictly separated from internal non-cash skill credits.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const sig = req.headers.get("x-razorpay-signature");

  if (secret) {
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (!sig || sig !== expected) {
      return NextResponse.json({ error: "Invalid Razorpay signature." }, { status: 401 });
    }
  }

  try {
    const payload = JSON.parse(rawBody || "{}") as { event?: string };
    return NextResponse.json({
      received: true,
      event: payload.event ?? "unknown",
      signatureVerified: Boolean(secret),
      mode: secret ? "LIVE_VERIFIED" : "SANDBOX_NO_SECRET",
    });
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400 });
  }
}
