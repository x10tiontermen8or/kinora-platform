import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "Moderation, telemetry, reconciliation, and scheduled digest controls for platform administrators.",
  openGraph: {
    title: "Admin Console · KINORA",
    description: "Moderation, telemetry, reconciliation, and scheduled digest controls for platform administrators.",
  },
};

export default function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
