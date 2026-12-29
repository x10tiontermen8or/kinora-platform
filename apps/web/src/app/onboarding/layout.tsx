import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Onboarding Studio",
  description: "Set up your skills, goals, and collaboration mode to unlock personalized SmartMatch loops.",
  openGraph: {
    title: "Onboarding Studio · KINORA",
    description: "Set up your skills, goals, and collaboration mode to unlock personalized SmartMatch loops.",
  },
};

export default function OnboardingStudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
