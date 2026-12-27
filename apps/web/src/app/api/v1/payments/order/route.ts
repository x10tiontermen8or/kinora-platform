import { NextRequest, NextResponse } from "next/server";

/**
 * Razorpay-ready escrow order scaffold for Paid Collaborations.
 * Strictly separated from internal non-cash skill credits.
 * Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server env before enabling live charges.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      projectId?: string;
      amountInr?: number;
      title?: string;
    };

    const amountInr = Number(body?.amountInr ?? 0);
    if (!body?.projectId || !Number.isFinite(amountInr) || amountInr <= 0) {
      return NextResponse.json(
        { error: "Valid projectId and positive amountInr are required." },
        { status: 400 },
      );
    }

    const subtotal = Math.round(amountInr * 100); // paise
    const platformFeeBps = 500; // 5%
    const platformFeePaise = Math.round((subtotal * platformFeeBps) / 10_000);
    const gstPaise = Math.round(platformFeePaise * 0.18); // 18% GST on platform fee
    const totalPayablePaise = subtotal + gstPaise;

    const liveKey = process.env.RAZORPAY_KEY_ID;
    const isLiveConfigured = Boolean(liveKey && process.env.RAZORPAY_KEY_SECRET);

    return NextResponse.json({
      mode: isLiveConfigured ? "LIVE_READY" : "SANDBOX_PREVIEW",
      provider: "RAZORPAY",
      currency: "INR",
      projectId: body.projectId,
      title: body.title ?? "Paid Collaboration Milestone",
      breakdown: {
        milestoneAmountInr: amountInr,
        platformFeePct: 5,
        platformFeeInr: Number((platformFeePaise / 100).toFixed(2)),
        gstOnFeePct: 18,
        gstInr: Number((gstPaise / 100).toFixed(2)),
        totalPayableInr: Number((totalPayablePaise / 100).toFixed(2)),
      },
      invoiceNumber: `KIN-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      note: isLiveConfigured
        ? "Server credentials detected; ready to create real Razorpay order."
        : "Sandbox preview only — set RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server env to enable live payments.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order calculation failed." },
      { status: 500 },
    );
  }
}
