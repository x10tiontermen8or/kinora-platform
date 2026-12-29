import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manifesto",
  description: "Why verifiable skill exchange and proof-of-work matter more than inflated resumes.",
  openGraph: {
    title: "Manifesto · KINORA",
    description: "Why verifiable skill exchange and proof-of-work matter more than inflated resumes.",
  },
};

export default function ManifestoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
