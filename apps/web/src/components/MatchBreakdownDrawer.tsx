"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MatchRecommendation } from "@kinora/types";
import { Sparkles, X } from "lucide-react";
import { MatchRadarChart } from "./MatchRadarChart";
import { KINORA_SPRING } from "@/lib/motion";

export function MatchBreakdownDrawer({
  match,
  onClose,
}: {
  match: MatchRecommendation | null;
  onClose: () => void;
}) {
  const axes = match
    ? [
        { label: "Complementary skills (35%)", value: match.compatibility.complementary },
        { label: "Shared goals (25%)", value: match.compatibility.goals },
        { label: "Availability overlap (20%)", value: match.compatibility.availability },
        { label: "Experience balance (10%)", value: match.compatibility.experience },
        { label: "Trust & reliability (10%)", value: match.compatibility.trust },
      ]
    : [];

  return (
    <AnimatePresence>
      {match && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] flex justify-end bg-black/50 backdrop-blur-sm"
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Match breakdown"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={KINORA_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-sm border-l p-6 flex flex-col gap-5 overflow-y-auto"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p
                  className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "var(--accent-text)" }}
                >
                  <Sparkles className="h-3 w-3" /> SmartMatch Breakdown
                </p>
                <h2 className="mt-1 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                  {match.candidate.fullName}
                </h2>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {match.matchScore}% overall compatibility
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: "var(--text-secondary)" }}
                aria-label="Close breakdown"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p
              className="rounded-xl border p-3 text-xs leading-relaxed"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
                color: "var(--text-secondary)",
              }}
            >
              {match.reason}
            </p>

            <MatchRadarChart compatibility={match.compatibility} size={188} />

            <div className="space-y-4">
              {axes.map((a) => (
                <div key={a.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span style={{ color: "var(--text-secondary)" }}>{a.label}</span>
                    <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                      {a.value}/100
                    </span>
                  </div>
                  <div
                    className="h-2 w-full rounded-full overflow-hidden"
                    style={{ backgroundColor: "var(--ring-track)" }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${a.value}%` }}
                      transition={{ duration: 0.45 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
