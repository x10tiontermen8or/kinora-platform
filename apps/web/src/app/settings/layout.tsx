import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings & Privacy",
  description: "Control notification preferences, accessibility density, DPDP data exports, and account safety.",
  openGraph: {
    title: "Settings & Privacy · KINORA",
    description: "Control notification preferences, accessibility density, DPDP data exports, and account safety.",
  },
};

export default function SettingsPrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
