import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in or create your KINORA account to sync swaps, credits, missions, and live rooms.",
  openGraph: {
    title: "Sign In · KINORA",
    description: "Sign in or create your KINORA account to sync swaps, credits, missions, and live rooms.",
  },
};

export default function SignInLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
