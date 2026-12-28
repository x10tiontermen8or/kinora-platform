"use client";

import React from "react";
import { motion } from "framer-motion";

/** Kinetic 3-dot wave typing bubble for live message threads. */
export function TypingWave({ name }: { name?: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs" style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
      <span className="inline-flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: "var(--accent)" }}
            animate={{ y: [0, -3.5, 0], opacity: [0.45, 1, 0.45] }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              delay: i * 0.16,
              ease: "easeInOut",
            }}
          />
        ))}
      </span>
      <span>{name ? `${name} is active` : "Active in thread"}</span>
    </div>
  );
}
