import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Opportunities",
  description: "Apply to vetted freelance gigs, co-build projects, and paid mentorships backed by INR milestone escrow.",
  openGraph: {
    title: "Opportunities · KINORA",
    description: "Apply to vetted freelance gigs, co-build projects, and paid mentorships backed by INR milestone escrow.",
  },
};

export default function OpportunitiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
