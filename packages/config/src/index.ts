export const BRAND = {
  /** Change this single field to rename the entire web + mobile ecosystem later. */
  name: "KINORA",
  codenameNote: "Working codename — finalized after domain & trademark check.",
  tagline: "Skills connect. Possibilities grow.",
  description:
    "A modern ecosystem to exchange skills, earn credits, build real missions, and prove what you can do.",
  domain: "kinora.app",
} as const;

export const THEME = {
  colors: {
    canvas: "#05070D",
    surface: "#0B101D",
    card: "#101726",
    cardHover: "#151D30",
    border: "rgba(255, 255, 255, 0.08)",
    borderStrong: "rgba(255, 255, 255, 0.16)",
    textPrimary: "#F4F6FB",
    textSecondary: "#9AA4BA",
    textMuted: "#636E86",
    violet: "#8B5CF6",
    violetBright: "#A78BFA",
    blue: "#38BDF8",
    emerald: "#34D399",
    amber: "#FBBF24",
    rose: "#FB7185",
  },
  radius: {
    sm: 10,
    md: 16,
    lg: 24,
    pill: 9999,
  },
} as const;

/** Initial hypothesis weights for SmartMatch v1 (adjust from real completion data). */
export const MATCH_WEIGHTS = {
  complementary: 0.35,
  goals: 0.25,
  availability: 0.2,
  experience: 0.1,
  trust: 0.1,
} as const;

export const PILLARS = [
  {
    id: "community",
    title: "Community",
    summary: "Profiles, SkillGraph, direct & circular swaps, credits, and collaborative missions.",
  },
  {
    id: "proof",
    title: "Proof",
    summary: "Verified deliverables, completed missions, and multi-axis reputation you can share.",
  },
  {
    id: "opportunities",
    title: "Opportunities",
    summary: "Optional paid collaborations, freelance work, and partnerships built on trust.",
  },
] as const;
