import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Messages",
  description: "Real-time threaded messaging with typing indicators, reactions, read receipts, and swap shortcuts.",
  openGraph: {
    title: "Messages · KINORA",
    description: "Real-time threaded messaging with typing indicators, reactions, read receipts, and swap shortcuts.",
  },
};

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
