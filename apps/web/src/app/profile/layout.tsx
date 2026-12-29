import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile & SkillGraph",
  description: "Manage offered and needed skills, availability slots, holographic proof pass, and weekly digests.",
  openGraph: {
    title: "Profile & SkillGraph · KINORA",
    description: "Manage offered and needed skills, availability slots, holographic proof pass, and weekly digests.",
  },
};

export default function ProfileSkillGraphLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
