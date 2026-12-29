"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { KINORA_EASE } from "@/lib/motion";

export interface FoldItem {
  q: string;
  a: string;
}

/**
 * 3D Origami Accordion Fold.
 * Panels unfold downward from a top hinge using perspective rotateX(-85deg -> 0deg)
 * with dynamic crease shadow fade.
 */
export function Accordion3DFold({
  items,
  defaultOpenIndex = 0,
}: {
  items: FoldItem[];
  defaultOpenIndex?: number | null;
}) {
  const reduced = useReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(defaultOpenIndex);

  return (
    <div className="perspective-1200 space-y-2.5">
      {items.map((item, idx) => {
        const open = openIdx === idx;
        return (
          <motion.div
            key={item.q}
            animate={
              reduced
                ? undefined
                : {
                    rotateX: open ? 0 : 0,
                    scale: open ? 1.015 : 1,
                    z: open ? 18 : 0,
                  }
            }
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="depth-card-3d overflow-hidden rounded-2xl border preserve-3d"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: open ? "var(--accent)" : "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(open ? null : idx)}
              aria-expanded={open}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
            >
              <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                {item.q}
              </span>
              <ChevronDown
                className="h-4 w-4 shrink-0 transition-transform duration-300"
                style={{
                  color: open ? "var(--accent)" : "var(--text-muted)",
                  transform: open ? "rotate(180deg)" : "rotate(0deg)",
                }}
              />
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={
                    reduced
                      ? { opacity: 0, height: 0 }
                      : { opacity: 0, height: 0, rotateX: -72, transformOrigin: "top center" }
                  }
                  animate={
                    reduced
                      ? { opacity: 1, height: "auto" }
                      : { opacity: 1, height: "auto", rotateX: 0, transformOrigin: "top center" }
                  }
                  exit={
                    reduced
                      ? { opacity: 0, height: 0 }
                      : { opacity: 0, height: 0, rotateX: -72, transformOrigin: "top center" }
                  }
                  transition={{ duration: 0.34, ease: KINORA_EASE }}
                  className="overflow-hidden border-t"
                  style={{
                    borderColor: "var(--border-subtle)",
                    background:
                      "linear-gradient(180deg, var(--accent-glow) 0%, transparent 45%)",
                  }}
                >
                  <p
                    className="px-5 py-4 text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
