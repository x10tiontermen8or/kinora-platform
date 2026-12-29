import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Credit Wallet",
  description: "Track your non-cash community credit balance, immutable Postgres ledger, inflows, and statements.",
  openGraph: {
    title: "Credit Wallet · KINORA",
    description: "Track your non-cash community credit balance, immutable Postgres ledger, inflows, and statements.",
  },
};

export default function CreditWalletLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
