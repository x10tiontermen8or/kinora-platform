"use client";

import React, { useEffect, useState } from "react";
import { Palette } from "lucide-react";

type ThemeId = "obsidian" | "slate" | "amber" | "paper";

const THEMES: Array<{ id: ThemeId; label: string; dot: string }> = [
  { id: "obsidian", label: "Obsidian Violet", dot: "bg-violet-400" },
  { id: "slate", label: "Founder Slate", dot: "bg-emerald-400" },
  { id: "amber", label: "Midnight Amber", dot: "bg-amber-400" },
  { id: "paper", label: "YC Paper (Light)", dot: "bg-orange-500" },
];

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("obsidian");

  useEffect(() => {
    const saved = (localStorage.getItem("kinora-theme") as ThemeId) || "obsidian";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    setTheme(next.id);
    document.documentElement.setAttribute("data-theme", next.id);
    localStorage.setItem("kinora-theme", next.id);
  };

  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <button
      onClick={cycleTheme}
      title={`Switch theme persona (${current.label})`}
      aria-label={`Switch theme persona (current: ${current.label})`}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors cursor-pointer shrink-0"
      style={{
        borderColor: "var(--border-default)",
        backgroundColor: "var(--bg-surface-elevated)",
        color: "var(--text-primary)",
      }}
    >
      <span className={`h-2 w-2 rounded-full ${current.dot}`} />
      <Palette className="h-3.5 w-3.5 hidden sm:block" strokeWidth={1.8} />
    </button>
  );
}
