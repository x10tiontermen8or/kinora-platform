"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "en" | "hi" | "ta" | "te" | "mr" | "bn";

const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  hi: "हि",
  ta: "த",
  te: "తె",
  mr: "म",
  bn: "বা",
};

const LOCALE_ORDER: Locale[] = ["en", "hi", "ta", "te", "mr", "bn"];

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
    "action.share": "Share",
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
    "disc.eyebrow": "SmartMatch Discovery",
    "disc.title": "People who complement what you build.",
    "disc.subtitle": "Ranked by complementary skills, shared goals, overlapping availability, and community trust.",
    "exch.eyebrow": "Exchange Hub",
    "exch.title": "Direct, credit, and circular swaps.",
    "exch.subtitle": "Every exchange runs through atomic Postgres RPCs with mutual confirmation — credits only settle once everyone signs off.",
    "miss.eyebrow": "Missions Workspace",
    "miss.title": "Build together, ship proof.",
    "miss.subtitle": "Click any task card to advance its status. Sign in to persist missions & Kanban tasks straight to Supabase.",
    "comm.eyebrow": "Community & Growth",
    "comm.title": "Where builders ship together.",
    "comm.subtitle": "Verified campus chapters, 48-hour Skill Drops, real shipped proof feed, Demo Days, mentor hours, and sponsored missions.",
    "comm.invite": "Invite (+25 cr)",
    "opp.eyebrow": "Opportunities Board",
    "opp.title": "Paid collaborations unlocked by real proof.",
    "opp.subtitle": "Optional freelance sprints, co-build partnerships, and mentorship — gated by verified swaps instead of inflated résumés.",
    "wal.eyebrow": "Credits & Ledger",
    "wal.title": "Every credit backed by an immutable entry.",
    "wal.subtitleLive": "Showing your real wallet balance and immutable PostgreSQL ledger entries.",
    "wal.subtitlePreview": "Preview mode · Sign in to receive +100 real starter credits in your Supabase ledger.",
    "prof.eyebrow": "Identity & Proof",
    "prof.completeness": "Profile completeness",
    "set.eyebrow": "Settings & Compliance",
    "set.title": "Privacy, reliability & plan.",
    "set.subtitle": "Built for India DPDP compliance: download your data anytime, manage deletion requests, and preview KINORA Pro.",
    "miss.newMission": "New mission",
    "miss.signInCreate": "Sign in to create",
    "miss.addTask": "Add task",
    "miss.addTaskPh": "Add a task to this mission...",
    "miss.filterPh": "Filter missions...",
    "miss.colTodo": "To do",
    "miss.colProgress": "In progress",
    "miss.colReview": "Review",
    "miss.colDone": "Done",
    "miss.progress": "Progress",
    "miss.creditPool": "credit pool",
    "miss.due": "Due",
    "exch.filterPh": "Filter exchanges...",
    "exch.all": "All",
    "exch.active": "Active",
    "exch.pending": "Pending",
    "exch.completed": "Completed",
    "exch.sessionRoom": "Session Room",
    "exch.dispute": "Dispute",
    "exch.confirm": "Confirm my completion",
    "exch.accept": "Accept & join cycle",
    "exch.waiting": "Waiting for other participant(s)",
    "wal.exportCsv": "Export CSV",
    "wal.balance": "Available Balance",
    "wal.earned": "Total earned",
    "wal.spent": "Total spent",
    "wal.ledgerTitle": "Immutable transaction ledger",
    "wal.all": "All",
    "wal.in": "Credits in",
    "wal.out": "Debits out",
    "comm.chapters": "Chapters",
    "comm.drops": "Skill Drops",
    "comm.feed": "Feed",
    "comm.demoDay": "Demo Day",
    "comm.mentors": "Mentors",
    "comm.tools": "Tools",
    "comm.joinHub": "Join hub",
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
    "action.share": "शेयर करें",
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
    "disc.eyebrow": "स्मार्टमैच खोज",
    "disc.title": "वे लोग जो आपकी स्किल्स को पूरा करते हैं।",
    "disc.subtitle": "पूरक स्किल्स, साझा लक्ष्य, समय की समानता और सामुदायिक भरोसे के आधार पर रैंक किए गए।",
    "exch.eyebrow": "एक्सचेंज हब",
    "exch.title": "डायरेक्ट, क्रेडिट और सर्कुलर स्वैप।",
    "exch.subtitle": "हर एक्सचेंज आपसी पुष्टि के साथ सुरक्षित रूप से पूरा होता है — दोनों पक्षों की सहमति के बाद ही क्रेडिट्स सेटल होते हैं।",
    "miss.eyebrow": "मिशन वर्कस्पेस",
    "miss.title": "साथ बनाएँ, असली प्रूफ़ शिप करें।",
    "miss.subtitle": "किसी भी टास्क कार्ड पर क्लिक करके उसका स्टेटस आगे बढ़ाएँ। Supabase में सेव करने के लिए साइन इन करें।",
    "comm.eyebrow": "समुदाय और ग्रोथ",
    "comm.title": "जहाँ बिल्डर्स साथ मिलकर बनाते हैं।",
    "comm.subtitle": "सत्यापित कैंपस चैप्टर, 48-घंटे के Skill Drops, प्रूफ़ फ़ीड, डेमो डे और मेंटर सेशन्स।",
    "comm.invite": "आमंत्रित करें (+25 cr)",
    "opp.eyebrow": "अवसर बोर्ड",
    "opp.title": "असली प्रूफ़ से खुलने वाले पेड प्रोजेक्ट्स।",
    "opp.subtitle": "फ्रीलांस स्प्रिंट, को-बिल्ड पार्टनरशिप और मेंटरशिप — रिज़्यूमे नहीं, सत्यापित स्वैप से अनलॉक।",
    "wal.eyebrow": "क्रेडिट्स और लेज़र",
    "wal.title": "हर क्रेडिट एक अपरिवर्तनीय रिकॉर्ड से सुरक्षित।",
    "wal.subtitleLive": "आपका असली वॉलेट बैलेंस और सुरक्षित PostgreSQL लेज़र रिकॉर्ड।",
    "wal.subtitlePreview": "प्रीव्यू मोड · अपने Supabase लेज़र में +100 स्टार्टर क्रेडिट्स पाने के लिए साइन इन करें।",
    "prof.eyebrow": "पहचान और प्रूफ़",
    "prof.completeness": "प्रोफ़ाइल पूर्णता",
    "set.eyebrow": "सेटिंग्स और गोपनीयता",
    "set.title": "गोपनीयता, विश्वसनीयता और प्लान।",
    "set.subtitle": "India DPDP अनुरूप: अपना डेटा कभी भी डाउनलोड करें, डिलीशन अनुरोध प्रबंधित करें और KINORA Pro देखें।",
    "miss.newMission": "नया मिशन",
    "miss.signInCreate": "बनाने के लिए साइन इन करें",
    "miss.addTask": "टास्क जोड़ें",
    "miss.addTaskPh": "इस मिशन में टास्क जोड़ें...",
    "miss.filterPh": "मिशन खोजें...",
    "miss.colTodo": "करना है",
    "miss.colProgress": "प्रगति पर",
    "miss.colReview": "समीक्षा",
    "miss.colDone": "पूर्ण",
    "miss.progress": "प्रगति",
    "miss.creditPool": "क्रेडिट पूल",
    "miss.due": "अंतिम तिथि",
    "exch.filterPh": "एक्सचेंज खोजें...",
    "exch.all": "सभी",
    "exch.active": "सक्रिय",
    "exch.pending": "लंबित",
    "exch.completed": "पूर्ण",
    "exch.sessionRoom": "सेशन रूम",
    "exch.dispute": "विवाद",
    "exch.confirm": "मेरा कार्य पूर्ण पुष्टि करें",
    "exch.accept": "स्वीकार करें और जुड़ें",
    "exch.waiting": "अन्य सदस्य की प्रतीक्षा",
    "wal.exportCsv": "CSV डाउनलोड",
    "wal.balance": "उपलब्ध बैलेंस",
    "wal.earned": "कुल कमाई",
    "wal.spent": "कुल खर्च",
    "wal.ledgerTitle": "सुरक्षित लेन-देन लेज़र",
    "wal.all": "सभी",
    "wal.in": "आए क्रेडिट्स",
    "wal.out": "खर्च क्रेडिट्स",
    "comm.chapters": "चैप्टर",
    "comm.drops": "स्किल ड्रॉप्स",
    "comm.feed": "फ़ीड",
    "comm.demoDay": "डेमो डे",
    "comm.mentors": "मेंटर",
    "comm.tools": "टूल्स",
    "comm.joinHub": "हब से जुड़ें",
  },
  ta: {
    "nav.home": "முகப்பு",
    "nav.discover": "கண்டறி",
    "nav.exchanges": "பரிமாற்றம்",
    "nav.missions": "பணிகள்",
    "nav.messages": "செய்திகள்",
    "nav.community": "சமூகம்",
    "nav.opportunities": "வாய்ப்புகள்",
    "nav.wallet": "வாலட்",
    "nav.profile": "சுயவிவரம்",
    "nav.settings": "அமைப்புகள்",
    "dash.title": "உங்கள் அடுத்த சிறந்த பரிமாற்றம் தயார்.",
    "hero.ctaPrimary": "SmartMatch பார்க்க",
    "hero.ctaSecondary": "பணிகளைப் பார்க்க",
  },
  te: {
    "nav.home": "హోమ్",
    "nav.discover": "కనుగొనండి",
    "nav.exchanges": "మార్పిడులు",
    "nav.missions": "మిషన్లు",
    "nav.messages": "సందేశాలు",
    "nav.community": "కమ్యూనిటీ",
    "nav.opportunities": "అవకాశాలు",
    "nav.wallet": "వాలెట్",
    "nav.profile": "ప్రొఫైల్",
    "nav.settings": "సెట్టింగ్‌లు",
    "dash.title": "మీ తదుపరి ఉత్తమ స్వాప్ సిద్ధంగా ఉంది.",
    "hero.ctaPrimary": "SmartMatch చూడండి",
    "hero.ctaSecondary": "మిషన్లు చూడండి",
  },
  mr: {
    "nav.home": "होम",
    "nav.discover": "शोधा",
    "nav.exchanges": "एक्सचेंज",
    "nav.missions": "मिशन",
    "nav.messages": "संदेश",
    "nav.community": "समुदाय",
    "nav.opportunities": "संधी",
    "nav.wallet": "वॉलेट",
    "nav.profile": "प्रोफाइल",
    "nav.settings": "सेटिंग्ज",
    "dash.title": "तुमचा पुढील सर्वोत्तम स्वॅप तयार आहे.",
    "hero.ctaPrimary": "SmartMatch पहा",
    "hero.ctaSecondary": "मिशन पहा",
  },
  bn: {
    "nav.home": "হোম",
    "nav.discover": "খুঁজুন",
    "nav.exchanges": "বিনিময়",
    "nav.missions": "মিশন",
    "nav.messages": "বার্তা",
    "nav.community": "কমিউনিটি",
    "nav.opportunities": "সুযোগ",
    "nav.wallet": "ওয়ালেট",
    "nav.profile": "প্রোফাইল",
    "nav.settings": "সেটিংস",
    "dash.title": "আপনার পরবর্তী সেরা সোয়াপ প্রস্তুত।",
    "hero.ctaPrimary": "SmartMatch দেখুন",
    "hero.ctaSecondary": "মিশন দেখুন",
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
      const saved = localStorage.getItem("kinora-locale") as Locale | null;
      if (saved && LOCALE_ORDER.includes(saved)) {
        setLocale(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const toggleLocale = () => {
    setLocale((prev) => {
      const next = LOCALE_ORDER[(LOCALE_ORDER.indexOf(prev) + 1) % LOCALE_ORDER.length];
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
      title={`Language: ${locale.toUpperCase()} (click to cycle EN / HI / TA / TE / MR / BN)`}
      aria-label="Toggle language"
      className="hidden sm:inline-flex h-8 items-center justify-center rounded-full border px-2.5 text-[10px] font-semibold cursor-pointer shrink-0 transition-colors hover:bg-[var(--bg-hover)]"
      style={{
        borderColor: "var(--border-default)",
        backgroundColor: "var(--bg-surface-elevated)",
        color: "var(--text-primary)",
      }}
    >
      {LOCALE_LABELS[locale]}
    </button>
  );
}
