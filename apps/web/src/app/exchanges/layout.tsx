import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Exchanges",
  description: "Manage active, pending, and completed skill exchanges with calendar invites, disputes, and live rooms.",
  openGraph: {
    title: "Exchanges · KINORA",
    description: "Manage active, pending, and completed skill exchanges with calendar invites, disputes, and live rooms.",
  },
};

export default function ExchangesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
