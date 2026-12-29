"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const SESSION_KEY = "kinora-intro-played";

/** Non-blocking <850ms SVG stroke-draw splash emblem shown once per browser session. */
export function BrandIntroReveal() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
      setVisible(true);
      const timer = window.setTimeout(() => setVisible(false), 820);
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
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[200] flex flex-col items-center justify-center gap-4"
          style={{ backgroundColor: "var(--bg-canvas)" }}
        >
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <motion.path
              d="M32 6L38.5 25.5L58 32L38.5 38.5L32 58L25.5 38.5L6 32L25.5 25.5L32 6Z"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: "easeInOut" }}
            />
          </svg>
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.12 }}
            className="text-xs font-bold tracking-[0.38em]"
            style={{ color: "var(--text-primary)" }}
          >
            KINORA
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
