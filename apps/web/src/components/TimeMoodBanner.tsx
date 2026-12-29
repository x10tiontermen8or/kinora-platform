"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";

/** Time-of-day adaptive atmospheric strip for the Dashboard command center. */
export function TimeMoodBanner({ name }: { name?: string | null }) {
  const [phase, setPhase] = useState<{
    greeting: string;
    mood: string;
    icon: "morning" | "afternoon" | "evening" | "night";
  }>({
    greeting: "Ready to build",
    mood: "Afternoon sprint",
    icon: "afternoon",
  });

  useEffect(() => {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) {
      setPhase({ greeting: "Good morning", mood: "Morning focus window", icon: "morning" });
    } else if (h >= 12 && h < 17) {
      setPhase({ greeting: "Good afternoon", mood: "Deep build sprint", icon: "afternoon" });
    } else if (h >= 17 && h < 21) {
      setPhase({ greeting: "Good evening", mood: "Prime skill-swap hours", icon: "evening" });
    } else {
      setPhase({ greeting: "Late-night ship", mood: "Quiet shipping mode", icon: "night" });
    }
  }, []);

  const Icon =
    phase.icon === "morning"
      ? Sunrise
      : phase.icon === "afternoon"
        ? Sun
        : phase.icon === "evening"
          ? Sunset
          : Moon;

  return (
    <div
      className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
      style={{
        background: "linear-gradient(110deg, var(--accent-soft) 0%, var(--bg-surface) 55%, var(--bg-surface-elevated) 100%)",
        borderColor: "var(--card-hover-border)",
      }}
    >
      <div className="flex items-center gap-3">
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
          style={{ backgroundColor: "var(--bg-surface)", color: "var(--accent)" }}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
            {phase.greeting}{name ? `, ${name}` : ""}
          </p>
          <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
            {phase.mood} · Adaptive workspace aura active
          </p>
        </div>
      </div>

      <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)", color: "var(--text-secondary)" }}>
        <Sparkles className="h-3 w-3" style={{ color: "var(--accent)" }} />
        Live context
      </span>
    </div>
  );
}
