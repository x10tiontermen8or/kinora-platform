"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "en" | "hi";

const DICTIONARY: Record<Locale, Record<string, string>> = {
  en: {
    "nav.home": "Home",
    "nav.discover": "Discover",
    "nav.exchanges": "Exchanges",
    "nav.missions": "Missions",
    "nav.messages": "Messages",
    "nav.community": "Community",
    "nav.opportunities": "Opportunities",
    "nav.wallet": "Wallet",
    "nav.profile": "Profile",
    "nav.settings": "Settings",
    "nav.admin": "Admin",
    "action.signin": "Sign in",
    "action.signout": "Sign out",
    "action.search": "Search",
    "action.save": "Save",
    "action.saved": "Saved",
    "dash.eyebrow": "Home",
    "dash.title": "Your next best swap is ready.",
    "dash.subtitle": "One place to match with complementary builders, ship real work, and earn proof people actually trust.",
    "dash.viewProof": "View my proof page",
    "dash.bestMatch": "Best match today",
    "dash.swapWith": "Swap with",
    "dash.startSwap": "Start swap",
    "dash.exploreLoops": "Explore 3-way loops",
    "dash.step1": "Pick skills you teach & want",
    "dash.step2": "Send your first swap proposal",
    "dash.step3": "Ship proof & unlock paid gigs",
    "dash.kpiCredits": "Credits",
    "dash.kpiSwaps": "Active swaps",
    "dash.kpiTasks": "Open tasks",
    "dash.kpiProof": "Verified proof",
    "dash.trending": "Most requested skills right now",
    "dash.wanted": "Wanted",
    "dash.offered": "Offered",
    "hero.sub": "Exchange skills directly, unlock 3-way circular swaps, earn non-cash credits, and ship real missions that turn into verified proof of work.",
    "hero.ctaPrimary": "Explore SmartMatch",
    "hero.ctaSecondary": "Browse missions",
  },
  hi: {
    "nav.home": "होम",
    "nav.discover": "खोजें",
    "nav.exchanges": "एक्सचेंज",
    "nav.missions": "मिशन",
    "nav.messages": "संदेश",
    "nav.community": "समुदाय",
    "nav.opportunities": "अवसर",
    "nav.wallet": "वॉलेट",
    "nav.profile": "प्रोफ़ाइल",
    "nav.settings": "सेटिंग्स",
    "nav.admin": "एडमिन",
    "action.signin": "साइन इन",
    "action.signout": "साइन आउट",
    "action.search": "खोजें",
    "action.save": "सेव करें",
    "action.saved": "सेव किया गया",
    "dash.eyebrow": "होम",
    "dash.title": "आपका अगला सबसे अच्छा स्वैप तैयार है।",
    "dash.subtitle": "समान सोच वाले बिल्डर्स से जुड़ें, असली काम पूरा करें और भरोसेमंद प्रूफ़ कमाएँ।",
    "dash.viewProof": "मेरा प्रूफ़ पेज देखें",
    "dash.bestMatch": "आज का बेस्ट मैच",
    "dash.swapWith": "इनके साथ स्वैप करें:",
    "dash.startSwap": "स्वैप शुरू करें",
    "dash.exploreLoops": "3-वे लूप देखें",
    "dash.step1": "अपनी स्किल्स और ज़रूरतें चुनें",
    "dash.step2": "अपना पहला स्वैप प्रस्ताव भेजें",
    "dash.step3": "प्रूफ़ बनाएं और पेड काम खोलें",
    "dash.kpiCredits": "क्रेडिट्स",
    "dash.kpiSwaps": "सक्रिय स्वैप",
    "dash.kpiTasks": "खुले टास्क",
    "dash.kpiProof": "सत्यापित प्रूफ़",
    "dash.trending": "अभी सबसे ज़्यादा माँगी जाने वाली स्किल्स",
    "dash.wanted": "माँग",
    "dash.offered": "उपलब्ध",
    "hero.sub": "स्किल्स का सीधा आदान-प्रदान करें, 3-वे सर्कुलर स्वैप खोलें, नॉन-कैश क्रेडिट्स कमाएँ और असली मिशन पूरे करके भरोसेमंद प्रूफ़ बनाएँ।",
    "hero.ctaPrimary": "SmartMatch देखें",
    "hero.ctaSecondary": "मिशन देखें",
  },
};

interface I18nContextValue {
  locale: Locale;
  toggleLocale: () => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  toggleLocale: () => {},
  t: (key) => DICTIONARY.en[key] ?? key,
});

export function useI18n() {
  return useContext(I18nContext);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kinora-locale");
      if (saved === "en" || saved === "hi") {
        setLocale(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const toggleLocale = () => {
    setLocale((prev) => {
      const next: Locale = prev === "en" ? "hi" : "en";
      document.documentElement.lang = next;
      try {
        localStorage.setItem("kinora-locale", next);
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const t = (key: string) => DICTIONARY[locale][key] ?? DICTIONARY.en[key] ?? key;

  return (
    <I18nContext.Provider value={{ locale, toggleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function LanguageToggle() {
  const { locale, toggleLocale } = useI18n();
  return (
    <button
      type="button"
      onClick={toggleLocale}
      title={locale === "en" ? "हिंदी में बदलें" : "Switch to English"}
      aria-label="Toggle language"
      className="hidden sm:inline-flex h-8 items-center justify-center rounded-full border px-2.5 text-[10px] font-semibold cursor-pointer shrink-0 transition-colors hover:bg-[var(--bg-hover)]"
      style={{
        borderColor: "var(--border-default)",
        backgroundColor: "var(--bg-surface-elevated)",
        color: "var(--text-primary)",
      }}
    >
      {locale === "en" ? "EN" : "हि"}
    </button>
  );
}
