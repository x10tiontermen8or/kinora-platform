"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Sliders } from "lucide-react";
import { useToast } from "./ToastProvider";

interface MasterySkill {
  name: string;
  level: number;
  category: string;
}

const DEFAULT_SKILLS: MasterySkill[] = [
  { name: "Frontend Architecture", level: 4, category: "Engineering" },
  { name: "UI/UX & Design Tokens", level: 4, category: "Design" },
  { name: "Arduino & ESP32", level: 5, category: "Hardware" },
  { name: "Supabase & SQL", level: 3, category: "Backend" },
];

const LABELS = ["", "Starter", "Working", "Solid", "Strong", "Mentor"];

/** Tactile skill proficiency equalizer bars with one-click bio headline copy. */
export function SkillMasteryBars({ initialSkills }: { initialSkills?: MasterySkill[] }) {
  const { toast } = useToast();
  const [skills, setSkills] = useState<MasterySkill[]>(
    initialSkills && initialSkills.length > 0 ? initialSkills.slice(0, 6) : DEFAULT_SKILLS,
  );

  const setLevel = (idx: number, level: number) => {
    setSkills((prev) => prev.map((s, i) => (i === idx ? { ...s, level } : s)));
  };

  const copySummary = () => {
    const headline = skills
      .slice()
      .sort((a, b) => b.level - a.level)
      .map((s) => `${s.name} (${LABELS[s.level]})`)
      .join(" · ");
    navigator.clipboard?.writeText(headline).then(
      () => toast("Skill headline copied to clipboard.", "success"),
      () => toast("Could not copy skill headline.", "error"),
    );
  };

  return (
    <div className="surface-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <Sliders className="h-4 w-4" style={{ color: "var(--accent)" }} />
            Skill Mastery Equalizer
          </h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Click bars (1–5) to calibrate your teaching confidence.
          </p>
        </div>
        <button
          type="button"
          onClick={copySummary}
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
        >
          <Copy className="h-3 w-3" /> Copy headline
        </button>
      </div>

      <div className="space-y-3">
        {skills.map((skill, idx) => (
          <div key={skill.name} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                {skill.name}
                <span className="ml-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {skill.category}
                </span>
              </span>
              <span className="text-[11px] font-semibold tabular-nums" style={{ color: "var(--accent)" }}>
                {LABELS[skill.level]} ({skill.level}/5)
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => {
                const active = n <= skill.level;
                return (
                  <motion.button
                    key={n}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setLevel(idx, n)}
                    className="h-2.5 rounded-full cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? "var(--accent)" : "var(--bg-surface-elevated)",
                      opacity: active ? 0.45 + n * 0.11 : 1,
                    }}
                    aria-label={`Set ${skill.name} to level ${n}`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
