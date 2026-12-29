export function calculateEscrowBreakdown(rawAmountInr: number) {
  const milestoneAmountInr = Math.max(0, Math.round(rawAmountInr));
  const platformFeeInr = Math.round(milestoneAmountInr * 0.05);
  const gstInr = Math.round(platformFeeInr * 0.18);
  return {
    milestoneAmountInr,
    platformFeeInr,
    gstInr,
    totalPayableInr: milestoneAmountInr + platformFeeInr + gstInr,
  };
}
