import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Missions",
  description: "Collaborate on milestone-based build missions with Kanban boards, timelines, and verified proof checks.",
  openGraph: {
    title: "Missions · KINORA",
    description: "Collaborate on milestone-based build missions with Kanban boards, timelines, and verified proof checks.",
  },
};

export default function MissionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
