import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your command center for active skill swaps, weekly velocity, KPIs, and SmartMatch recommendations.",
  openGraph: {
    title: "Dashboard · KINORA",
    description: "Your command center for active skill swaps, weekly velocity, KPIs, and SmartMatch recommendations.",
  },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
