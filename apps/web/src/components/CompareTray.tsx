"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MatchRecommendation } from "@kinora/types";
import { Scale, X } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { KINORA_SPRING } from "@/lib/motion";

/** #14 Floating Compare Tray (pin up to 3 builders side-by-side in a BottomSheet). */
export function CompareTray({
  items,
  onRemove,
  onClear,
  onPropose,
}: {
  items: MatchRecommendation[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onPropose: (m: MatchRecommendation) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={KINORA_SPRING}
            className="surface-card fixed bottom-20 left-1/2 z-[65] -translate-x-1/2 flex items-center gap-3 rounded-full border px-4 py-2 shadow-2xl lg:bottom-6"
            style={{ borderColor: "var(--card-hover-border)" }}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap" style={{ color: "var(--text-primary)" }}>
              <Scale className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              {items.length}/3 pinned
            </span>
            <div className="flex -space-x-1.5">
              {items.map((m) => (
                <button
                  key={m.matchId}
                  type="button"
                  onClick={() => onRemove(m.matchId)}
                  title={`Remove ${m.candidate.fullName}`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 bg-gradient-to-br ${m.candidate.accentGradient} text-[9px] font-bold text-white cursor-pointer`}
                  style={{ borderColor: "var(--bg-surface)" }}
                >
                  {m.candidate.initials}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
            >
              Compare
            </button>
            <button type="button" onClick={onClear} aria-label="Clear comparison" className="cursor-pointer opacity-60 hover:opacity-100" style={{ color: "var(--text-secondary)" }}>
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomSheet
        open={open}
        title="Side-by-Side Builder Comparison"
        subtitle="Compare match scores, reliability, location, and reciprocal skills."
        onClose={() => setOpen(false)}
        maxWidthClass="max-w-3xl"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {items.map((m) => (
            <div
              key={m.matchId}
              className="rounded-2xl border p-4 space-y-3"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{m.candidate.fullName}</p>
                <span className="text-xs font-bold tabular-nums" style={{ color: "var(--accent-text)" }}>{m.matchScore}%</span>
              </div>
              <div className="space-y-1.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                <p><strong>City:</strong> {m.candidate.location}</p>
                <p><strong>Reliability:</strong> {m.candidate.reputation.reliability}%</p>
                <p><strong>Verified swaps:</strong> {m.candidate.reputation.completedCount}</p>
                <p><strong>Offers:</strong> {m.candidate.skillsOffered.map((s) => s.skillName).slice(0, 2).join(", ")}</p>
                <p><strong>Wants:</strong> {m.candidate.skillsNeeded.map((s) => s.skillName).slice(0, 2).join(", ")}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onPropose(m);
                }}
                className="w-full rounded-full py-2 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                Propose swap
              </button>
            </div>
          ))}
        </div>
      </BottomSheet>
    </>
  );
}
