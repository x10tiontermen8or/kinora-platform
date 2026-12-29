import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Proof Feed",
  description: "Browse peer-verified GitHub PRs, Figma designs, live demos, and shipped deliverables.",
  openGraph: {
    title: "Proof Feed · KINORA",
    description: "Browse peer-verified GitHub PRs, Figma designs, live demos, and shipped deliverables.",
  },
};

export default function ProofFeedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
