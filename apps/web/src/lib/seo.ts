import type { Metadata } from "next";

const SITE_NAME = "KINORA";

export function createRouteMetadata(options: {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
}): Metadata {
  const fullTitle = `${options.title} · ${SITE_NAME}`;
  return {
    title: options.title,
    description: options.description,
    openGraph: {
      title: fullTitle,
      description: options.description,
      siteName: SITE_NAME,
      type: "website",
      ...(options.path ? { url: options.path } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: options.description,
    },
    ...(options.noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
