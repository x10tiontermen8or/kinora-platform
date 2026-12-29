import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { BRAND } from "@kinora/config";
import { AmbientMesh } from "@/components/AmbientMesh";
import { AuthProvider } from "@/components/AuthProvider";
import { BackToTop } from "@/components/BackToTop";
import { I18nProvider } from "@/components/I18nProvider";
import { PwaRegister } from "@/components/PwaRegister";
import { ScrollStoryRail } from "@/components/ScrollStoryRail";
import { ShortcutsModal } from "@/components/ShortcutsModal";
import { BrandIntroReveal } from "@/components/BrandIntroReveal";
import { TapRipple } from "@/components/TapRipple";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kinora.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description: BRAND.description,
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
    type: "website",
    siteName: BRAND.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: BRAND.name,
  description: BRAND.description,
  url: SITE_URL,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('kinora-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);var a=JSON.parse(localStorage.getItem('kinora-a11y-prefs-v1')||'null');if(a){if(a.density)document.documentElement.setAttribute('data-density',a.density);if(a.contrast)document.documentElement.setAttribute('data-contrast','high');if(a.reducedMotion)document.documentElement.setAttribute('data-motion','reduced');if(a.readingSpacing)document.documentElement.setAttribute('data-reading','wide');}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-orange-500/25">
        <I18nProvider>
          <AuthProvider>
            <ToastProvider>
              <ScrollStoryRail />
              <AmbientMesh />
              <BrandIntroReveal />
              <TapRipple />
              <PwaRegister />
              {children}
              <ShortcutsModal />
              <BackToTop />
            </ToastProvider>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
