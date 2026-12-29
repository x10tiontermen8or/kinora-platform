"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const SESSION_KEY = "kinora-intro-played-v2";

/** Non-blocking floating SVG stroke-draw emblem shown briefly once per session without blanking the hero. */
export function BrandIntroReveal() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
      setVisible(true);
      const timer = window.setTimeout(() => setVisible(false), 900);
      return () => window.clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, y: -12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed left-1/2 top-16 z-[200] flex -translate-x-1/2 items-center gap-2.5 rounded-full border px-4 py-2 shadow-xl backdrop-blur-xl"
          style={{
            backgroundColor: "color-mix(in srgb, var(--bg-surface) 90%, transparent)",
            borderColor: "var(--card-hover-border)",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 64 64" fill="none">
            <motion.path
              d="M32 6L38.5 25.5L58 32L38.5 38.5L32 58L25.5 38.5L6 32L25.5 25.5L32 6Z"
              stroke="var(--accent)"
              strokeWidth="4"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, ease: "easeInOut" }}
            />
          </svg>
          <span className="text-[11px] font-bold tracking-[0.28em]" style={{ color: "var(--text-primary)" }}>
            KINORA
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
