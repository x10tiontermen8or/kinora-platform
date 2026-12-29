/** Non-cash community credit ledger calculation helpers. */

export interface LedgerEntryLike {
  amount: number;
  createdAt?: string;
}

export function sumCreditBalance(entries: readonly LedgerEntryLike[]): number {
  return entries.reduce((acc, entry) => acc + (Number.isFinite(entry.amount) ? Math.round(entry.amount) : 0), 0);
}

export function summarizeLedgerFlows(entries: readonly LedgerEntryLike[]): {
  balance: number;
  earned: number;
  spent: number;
  txCount: number;
} {
  let earned = 0;
  let spent = 0;
  for (const e of entries) {
    const amt = Number.isFinite(e.amount) ? Math.round(e.amount) : 0;
    if (amt > 0) earned += amt;
    else if (amt < 0) spent += Math.abs(amt);
  }
  return {
    balance: earned - spent,
    earned,
    spent,
    txCount: entries.length,
  };
}

export function hasNonNegativeInvariant(balance: number): boolean {
  return Number.isFinite(balance) && balance >= 0;
}
