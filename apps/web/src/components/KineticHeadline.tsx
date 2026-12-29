"use client";

import React from "react";
import { motion } from "framer-motion";
import { KINORA_EASE } from "@/lib/motion";

/**
 * Staggered word-by-word masked headline reveal inspired by Framer showcase sites.
 */
export function KineticHeadline({
  words,
  accentIndex,
  className = "",
}: {
  words: string[];
  accentIndex?: number;
  className?: string;
}) {
  return (
    <h1 className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-visible align-bottom mr-[0.26em] pb-[0.18em] -mb-[0.18em]">
          <motion.span
            initial={{ y: "28%", opacity: 0.96 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 0.42,
              delay: 0.03 + idx * 0.05,
              ease: KINORA_EASE,
            }}
            className={`inline-block ${
              accentIndex === idx ? "italic font-normal" : ""
            }`}
            style={
              accentIndex === idx
                ? {
                    fontFamily: "var(--font-serif), Georgia, serif",
                    color: "var(--accent)",
                  }
                : { color: "var(--text-primary)" }
            }
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}
