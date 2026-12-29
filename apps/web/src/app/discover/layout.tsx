import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover Builders",
  description: "Explore 2-way and 3-way circular skill swaps using Grid, Swipe, Constellation, and the interactive 3D Skill Globe.",
  openGraph: {
    title: "Discover Builders · KINORA",
    description: "Explore 2-way and 3-way circular skill swaps using Grid, Swipe, Constellation, and the interactive 3D Skill Globe.",
  },
};

export default function DiscoverBuildersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
