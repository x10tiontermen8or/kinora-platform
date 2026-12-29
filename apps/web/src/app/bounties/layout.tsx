import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bounties & Hackathons",
  description: "Form balanced teams for sponsored hackathons and real startup prize pools.",
  openGraph: {
    title: "Bounties & Hackathons · KINORA",
    description: "Form balanced teams for sponsored hackathons and real startup prize pools.",
  },
};

export default function BountiesHackathonsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
