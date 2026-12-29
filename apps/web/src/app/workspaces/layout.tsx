import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workspaces & Hubs",
  description: "Request access to private campus, startup, and guild hubs or launch a new workspace.",
  openGraph: {
    title: "Workspaces & Hubs · KINORA",
    description: "Request access to private campus, startup, and guild hubs or launch a new workspace.",
  },
};

export default function WorkspacesHubsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
