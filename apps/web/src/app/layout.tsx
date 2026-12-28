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

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.description,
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
            __html: `(function(){try{var t=localStorage.getItem('kinora-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-orange-500/25">
        <I18nProvider>
          <AuthProvider>
            <ToastProvider>
              <ScrollStoryRail />
              <AmbientMesh />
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
