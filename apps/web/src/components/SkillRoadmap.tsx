"use client";

import React from "react";
import { motion } from "framer-motion";
import { Award, CheckCircle2, Compass, Sparkles } from "lucide-react";
import { EASE_LUXURY } from "./MotionPrimitives";

const STAGES = [
  { id: "beginner", label: "Beginner", desc: "Profile & 1 skill added", min: 0, icon: Compass },
  { id: "builder", label: "Builder", desc: "1+ verified swap", min: 1, icon: Sparkles },
  { id: "mentor", label: "Verified Mentor", desc: "5+ swaps & 90+ trust", min: 5, icon: CheckCircle2 },
  { id: "opp", label: "Opportunity Eligible", desc: "10+ swaps & mission proof", min: 10, icon: Award },
];

export function SkillRoadmap({ completedCount }: { completedCount: number }) {
  const unlockedCount = STAGES.filter((s) => completedCount >= s.min).length;
  const pct = Math.round((unlockedCount / STAGES.length) * 100);

  return (
    <div className="space-y-3">
      {/* Animated horizontal progression track */}
      <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-secondary)" }}>
        <span className="font-semibold uppercase tracking-[0.14em]">Skill Progression</span>
        <span className="tabular-nums font-semibold" style={{ color: "var(--accent-text)" }}>
          {unlockedCount}/{STAGES.length} milestones ({pct}%)
        </span>
      </div>
      <div
        className="h-1.5 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: "var(--ring-track)" }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: EASE_LUXURY }}
          className="h-full rounded-full"
          style={{ backgroundColor: "var(--accent)" }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-1">
        {STAGES.map((stage, idx) => {
          const unlocked = completedCount >= stage.min;
          const Icon = stage.icon;
          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_LUXURY }}
              whileHover={{ y: -3, scale: 1.015 }}
              className="rounded-2xl border p-4 transition-shadow"
              style={{
                backgroundColor: unlocked ? "var(--bg-surface-elevated)" : "var(--bg-surface)",
                borderColor: unlocked ? "var(--accent)" : "var(--border-subtle)",
                opacity: unlocked ? 1 : 0.72,
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "var(--text-muted)" }}
                >
                  0{idx + 1}
                </span>
                <Icon
                  className="h-4 w-4"
                  style={{ color: unlocked ? "var(--accent)" : "var(--text-muted)" }}
                />
              </div>
              <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                {stage.label}
              </p>
              <p className="mt-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {stage.desc}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
