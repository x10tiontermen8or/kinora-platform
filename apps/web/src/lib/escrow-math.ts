/** Canonical INR milestone escrow math (strictly separate from non-cash credits). */

export const PLATFORM_FEE_RATE = 0.05;
export const GST_RATE = 0.18;

export interface EscrowBreakdown {
  milestoneAmountInr: number;
  platformFeeInr: number;
  gstInr: number;
  totalPayableInr: number;
  creatorPayoutInr: number;
}

export function calculateEscrowBreakdown(rawAmountInr: number): EscrowBreakdown {
  if (!Number.isFinite(rawAmountInr) || rawAmountInr <= 0) {
    throw new Error("Milestone amount must be a positive INR value");
  }
  const milestoneAmountInr = Math.round(rawAmountInr);
  const platformFeeInr = Math.round(milestoneAmountInr * PLATFORM_FEE_RATE);
  const gstInr = Math.round(platformFeeInr * GST_RATE);
  const totalPayableInr = milestoneAmountInr + platformFeeInr + gstInr;
  const creatorPayoutInr = milestoneAmountInr;
  return {
    milestoneAmountInr,
    platformFeeInr,
    gstInr,
    totalPayableInr,
    creatorPayoutInr,
  };
}
