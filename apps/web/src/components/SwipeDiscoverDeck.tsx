"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import type { MatchRecommendation } from "@kinora/types";
import { Check, MapPin, RotateCcw, Sparkles, X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";

/**
 * #1 Magnetic Snap-Back Swipe Card Stack for Discover (swipe right = Propose, left = Skip).
 */
export function SwipeDiscoverDeck({
  matches,
  onPropose,
}: {
  matches: MatchRecommendation[];
  onPropose: (m: MatchRecommendation) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const current = matches[idx];

  const advance = (action: "SWAP" | "SKIP") => {
    if (!current) return;
    if (action === "SWAP") onPropose(current);
    setDragX(0);
    setIdx((i) => i + 1);
  };

  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 110) advance("SWAP");
    else if (info.offset.x < -110) advance("SKIP");
    else setDragX(0);
  };

  if (!current) {
    return (
      <div className="surface-card mx-auto max-w-sm rounded-3xl p-8 text-center space-y-3">
        <Sparkles className="mx-auto h-6 w-6" style={{ color: "var(--accent)" }} />
        <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          You reviewed every match!
        </p>
        <button
          type="button"
          onClick={() => setIdx(0)}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
        >
          <RotateCcw className="h-3.5 w-3.5" /> Start deck again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4">
      <div className="relative h-[380px] w-full">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={current.matchId}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDrag={(_, info) => setDragX(info.offset.x)}
            onDragEnd={onDragEnd}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: dragX * 0.04 }}
            exit={{ opacity: 0, x: dragX >= 0 ? 220 : -220, scale: 0.92 }}
            transition={KINORA_SPRING}
            className="surface-card absolute inset-0 flex flex-col justify-between rounded-3xl p-6 cursor-grab active:cursor-grabbing select-none"
            style={{ borderColor: Math.abs(dragX) > 40 ? "var(--card-hover-border)" : "var(--border-default)" }}
          >
            {/* Dynamic stamp overlay */}
            {dragX > 55 && (
              <span className="absolute right-5 top-5 rounded-lg border-2 border-emerald-500 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-emerald-500 rotate-12">
                SWAP
              </span>
            )}
            {dragX < -55 && (
              <span className="absolute left-5 top-5 rounded-lg border-2 border-rose-500 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-rose-500 -rotate-12">
                SKIP
              </span>
            )}

            <div>
              <div className="flex items-center justify-between gap-3">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${current.candidate.accentGradient} text-lg font-bold text-white`}>
                  {current.candidate.initials}
                </div>
                <span className="rounded-full px-3 py-1 text-xs font-bold tabular-nums" style={{ backgroundColor: "var(--card-hover-glow)", color: "var(--accent-text)" }}>
                  {current.matchScore}% match
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
                {current.candidate.fullName}
              </h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                <MapPin className="h-3.5 w-3.5" /> {current.candidate.location}
              </p>
              <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {current.candidate.bio}
              </p>
            </div>

            <div className="space-y-2.5 border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
              <p className="text-[11px]" style={{ color: "var(--accent-text)" }}>
                <strong>Offers:</strong> {current.candidate.skillsOffered.map((s) => s.skillName).join(", ")}
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                <strong>Wants:</strong> {current.candidate.skillsNeeded.map((s) => s.skillName).join(", ")}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => advance("SKIP")}
          aria-label="Skip match"
          className="flex h-12 w-12 items-center justify-center rounded-full border text-rose-500 border-rose-500/40 hover:bg-rose-500/10 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
        <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
          {idx + 1} / {matches.length}
        </span>
        <button
          type="button"
          onClick={() => advance("SWAP")}
          aria-label="Propose swap"
          className="flex h-12 w-12 items-center justify-center rounded-full text-white bg-emerald-500 hover:bg-emerald-600 cursor-pointer shadow-lg"
        >
          <Check className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
