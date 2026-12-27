"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_LUXURY } from "./MotionPrimitives";

const PULSES = [
  "3-way loop completed · Bengaluru · 2m ago",
  "ESP32 ↔ UI/UX swap verified · Mumbai · 9m ago",
  "New mission opened · 240 cr pool · Remote",
  "Zero Ghosting badge earned · Kochi · 18m ago",
  "5-axis review posted (4.9/5) · Delhi · 24m ago",
];

export function LiveActivityTicker() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIdx((i) => (i + 1) % PULSES.length), 3600);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="inline-flex h-7 items-center gap-2 overflow-hidden rounded-full border px-3 text-[11px]"
      style={{
        borderColor: "var(--border-default)",
        backgroundColor: "var(--bg-surface)",
        color: "var(--text-secondary)",
      }}
    >
      <span className="live-dot" />
      <AnimatePresence mode="wait">
        <motion.span
          key={idx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: EASE_LUXURY }}
          className="whitespace-nowrap"
        >
          {PULSES[idx]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
