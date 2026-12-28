"use client";

import React from "react";
import { motion } from "framer-motion";

/** #8 Real 5-bar kinetic audio equalizer pill shown while speaking in Meeting Room. */
export function AudioWaveform({ active }: { active: boolean }) {
  return (
    <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
      {[0.4, 0.9, 0.6, 1, 0.5].map((peak, i) => (
        <motion.span
          key={i}
          animate={
            active
              ? { scaleY: [0.3, peak, 0.35] }
              : { scaleY: 0.25 }
          }
          transition={
            active
              ? { duration: 0.45 + i * 0.08, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.2 }
          }
          style={{
            backgroundColor: active ? "#10b981" : "var(--text-muted)",
            transformOrigin: "bottom",
          }}
          className="h-3 w-[2.5px] rounded-full"
        />
      ))}
    </span>
  );
}
