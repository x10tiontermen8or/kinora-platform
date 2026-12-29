"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCw } from "lucide-react";

interface FlipCard3DProps {
  front: React.ReactNode;
  back: React.ReactNode;
  className?: string;
  heightClass?: string;
  /** Flip on hover as well as click/keyboard. */
  flipOnHover?: boolean;
  /** Accessible label for flip button. */
  label?: string;
}

/**
 * True 180-degree Y-axis 3D Flip Card using preserve-3d and backface-hidden.
 * Supports tap, keyboard Enter/Space, and optional hover flip.
 */
export function FlipCard3D({
  front,
  back,
  className = "",
  heightClass = "h-56",
  flipOnHover = false,
  label = "Flip card to see details",
}: FlipCard3DProps) {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className={`perspective-1200 relative ${heightClass} ${className}`}
      onMouseEnter={flipOnHover ? () => setFlipped(true) : undefined}
      onMouseLeave={flipOnHover ? () => setFlipped(false) : undefined}
    >
      <motion.button
        type="button"
        aria-label={label}
        aria-pressed={flipped}
        onClick={() => setFlipped((v) => !v)}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          reduced
            ? { duration: 0.01 }
            : { type: "spring", stiffness: 220, damping: 24, mass: 0.9 }
        }
        className="preserve-3d relative h-full w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-2xl"
      >
        {/* Front Face */}
        <div
          className="backface-hidden depth-card-3d absolute inset-0 flex flex-col justify-between rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {front}
          <span
            className="inline-flex items-center gap-1 self-end text-[10px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: "var(--text-muted)" }}
          >
            <RotateCw className="h-3 w-3" /> Flip 3D
          </span>
        </div>

        {/* Back Face */}
        <div
          className="backface-hidden depth-card-3d absolute inset-0 flex flex-col justify-between rounded-2xl border p-5"
          style={{
            transform: "rotateY(180deg)",
            backgroundColor: "var(--bg-surface-elevated)",
            borderColor: "var(--depth-edge)",
          }}
        >
          {back}
          <span
            className="inline-flex items-center gap-1 self-end text-[10px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: "var(--accent-text)" }}
          >
            <RotateCw className="h-3 w-3" /> Back
          </span>
        </div>
      </motion.button>
    </div>
  );
}
