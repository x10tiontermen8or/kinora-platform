import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline Mode",
  description: "You are currently offline. Cached KINORA screens remain available until your connection returns.",
  openGraph: {
    title: "Offline Mode · KINORA",
    description: "You are currently offline. Cached KINORA screens remain available until your connection returns.",
  },
};

export default function OfflineModeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
