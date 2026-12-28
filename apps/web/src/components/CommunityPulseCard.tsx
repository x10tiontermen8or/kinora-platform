"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, CheckCircle2 } from "lucide-react";

const STORAGE_KEY = "kinora-community-poll-v1";

const OPTIONS = [
  { id: "hardware", label: "ESP32 & Hardware Sprint", baseVotes: 18 },
  { id: "design", label: "Design Systems & Framer Motion", baseVotes: 24 },
  { id: "ai", label: "AI Agents & Prompt Engineering", baseVotes: 31 },
  { id: "growth", label: "Indie Launch & First 100 Users", baseVotes: 14 },
];

/** Interactive weekly topic poll saved in localStorage (preview pulse). */
export function CommunityPulseCard() {
  const [vote, setVote] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setVote(saved);
    } catch {
      // Ignore
    }
  }, []);

  const castVote = (id: string) => {
    const next = vote === id ? null : id;
    setVote(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, next);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const totalVotes = OPTIONS.reduce((s, o) => s + o.baseVotes, 0) + (vote ? 1 : 0);

  return (
    <div className="surface-card rounded-2xl p-5 mb-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" style={{ color: "var(--accent)" }} />
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Next Weekend Skill-Drop Poll
          </h3>
        </div>
        <span className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>
          Local preview vote · {totalVotes} total
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {OPTIONS.map((opt) => {
          const votes = opt.baseVotes + (vote === opt.id ? 1 : 0);
          const pct = Math.round((votes / Math.max(1, totalVotes)) * 100);
          const selected = vote === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => castVote(opt.id)}
              className="relative overflow-hidden rounded-xl border p-3 text-left cursor-pointer transition-colors"
              style={{
                borderColor: selected ? "var(--accent)" : "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0"
                style={{
                  backgroundColor: selected ? "var(--accent-soft)" : "var(--bg-hover)",
                  opacity: selected ? 1 : 0.65,
                }}
              />
              <div className="relative flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: "var(--text-primary)" }}>
                  {selected && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />}
                  {opt.label}
                </span>
                <span className="font-semibold tabular-nums" style={{ color: selected ? "var(--accent)" : "var(--text-muted)" }}>
                  {pct}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
