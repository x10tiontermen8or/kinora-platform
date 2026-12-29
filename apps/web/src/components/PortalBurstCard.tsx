"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PortalBurstCardProps {
  /** Floating element that breaks out above the card plane on hover. */
  floatingBadge: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * 3D Pop-Out Breakout Frame.
 * On hover the card tilts gently backward while the hero badge lifts straight out
 * past the top border along +Z with a soft glowing depth halo behind it.
 */
export function PortalBurstCard({
  floatingBadge,
  children,
  className = "",
}: PortalBurstCardProps) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`perspective-1000 relative pt-9 ${className}`}
    >
      <motion.div
        animate={
          reduced
            ? undefined
            : {
                rotateX: hovered ? 5 : 0,
                scale: hovered ? 1.02 : 1,
              }
        }
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="preserve-3d depth-card-3d relative rounded-3xl border px-6 pb-6 pt-12"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: hovered ? "var(--depth-edge)" : "var(--border-subtle)",
        }}
      >
        {/* Expanding halo behind floating cutout */}
        <motion.div
          aria-hidden="true"
          animate={
            reduced
              ? undefined
              : { scale: hovered ? 1.35 : 0.9, opacity: hovered ? 0.85 : 0.35 }
          }
          transition={{ duration: 0.35 }}
          className="pointer-events-none absolute -top-9 left-1/2 h-20 w-20 -translate-x-1/2 rounded-full blur-2xl"
          style={{ backgroundColor: "var(--depth-glow-strong)" }}
        />

        {/* Breakout hero badge leaping above card edge */}
        <motion.div
          animate={
            reduced
              ? undefined
              : {
                  y: hovered ? -18 : 0,
                  z: hovered ? 62 : 24,
                  scale: hovered ? 1.12 : 1,
                }
          }
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="absolute -top-8 left-1/2 -translate-x-1/2 z-20"
        >
          {floatingBadge}
        </motion.div>

        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  );
}
