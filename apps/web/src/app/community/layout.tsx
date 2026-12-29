import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community",
  description: "Join local chapters, 48-hour Skill Drops, leaderboards, Demo Day showcases, and mentor office hours.",
  openGraph: {
    title: "Community · KINORA",
    description: "Join local chapters, 48-hour Skill Drops, leaderboards, Demo Day showcases, and mentor office hours.",
  },
};

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
