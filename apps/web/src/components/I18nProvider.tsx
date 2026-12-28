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
    "action.signin": "Sign in",
    "action.signout": "Sign out",
    "action.search": "Search",
    "action.save": "Save",
    "action.saved": "Saved",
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
    "action.signin": "साइन इन",
    "action.signout": "साइन आउट",
    "action.search": "खोजें",
    "action.save": "सेव करें",
    "action.saved": "सेव किया गया",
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
      if (saved === "en" || saved === "hi") setLocale(saved);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLocale = () => {
    setLocale((prev) => {
      const next: Locale = prev === "en" ? "hi" : "en";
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
      title={locale === "en" ? "Switch to Hindi" : "Switch to English"}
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
