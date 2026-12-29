"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight, Flame, Layers } from "lucide-react";

export interface DeckCardItem {
  id: string;
  title: string;
  reward: number;
  ends: string;
  participants: number;
}

/**
 * 3D Stacked Z-Depth Shuffle Deck.
 * Top card throws off in a rotateY/translateX 3D arc while the cards behind pop forward.
 */
export function CardDeckShuffle3D({ items }: { items: DeckCardItem[] }) {
  const reduced = useReducedMotion();
  const [cursor, setCursor] = useState(0);

  if (items.length === 0) return null;

  const ordered = [0, 1, 2]
    .filter((offset) => offset < items.length)
    .map((offset) => ({
      depth: offset,
      item: items[(cursor + offset) % items.length],
    }))
    .reverse();

  return (
    <div className="surface-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center gap-6 overflow-x-clip">
      <div className="sm:w-56 shrink-0 space-y-2">
        <p className="editorial-kicker inline-flex items-center gap-1.5" style={{ color: "var(--accent-text)" }}>
          <Layers className="h-3 w-3" /> 3D Drop Deck
        </p>
        <h3 className="text-base font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>
          Flick through active 48h sprints.
        </h3>
        <button
          type="button"
          onClick={() => setCursor((c) => (c + 1) % items.length)}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:opacity-90"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          Shuffle next <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="perspective-1000 relative h-40 flex-1 min-w-[220px]">
        <AnimatePresence mode="popLayout">
          {ordered.map(({ item, depth }) => {
            const isFront = depth === 0;
            return (
              <motion.div
                key={`${item.id}-${cursor}`}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : isFront
                      ? { opacity: 1, x: 18, y: 12, scale: 0.94, rotateZ: 2 }
                      : { opacity: 0.7, x: depth * 18, y: depth * 10, scale: 1 - depth * 0.06 }
                }
                animate={
                  reduced
                    ? { opacity: isFront ? 1 : 0 }
                    : {
                        opacity: 1 - depth * 0.2,
                        x: depth * 18,
                        y: depth * 10,
                        z: -depth * 36,
                        scale: 1 - depth * 0.05,
                        rotateZ: depth * 2,
                      }
                }
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, x: -160, y: -16, rotateY: -28, rotateZ: -10, scale: 0.92 }
                }
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                onClick={() => setCursor((c) => (c + 1) % items.length)}
                className="depth-card-3d absolute inset-y-2 left-0 right-10 rounded-2xl border p-4 flex flex-col justify-between cursor-pointer"
                style={{
                  backgroundColor: isFront ? "var(--bg-surface)" : "var(--bg-surface-elevated)",
                  borderColor: isFront ? "var(--depth-edge)" : "var(--border-subtle)",
                  zIndex: 20 - depth,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                  >
                    <Flame className="h-3 w-3" /> +{item.reward} cr
                  </span>
                  <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {item.participants} joined
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {item.ends} · Tap card to flip deck
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
