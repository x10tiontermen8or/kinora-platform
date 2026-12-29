"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

interface ParallaxStage3DProps {
  title: string;
  subtitle: string;
  chips: string[];
  className?: string;
}

/**
 * 3-Plane Cursor Parallax Floating Stage.
 * Background aura (0.3x), central copy (0.65x), and floating chips (1.35x)
 * drift independently in 3D perspective as your cursor moves.
 */
export function ParallaxStage3D({
  title,
  subtitle,
  chips,
  className = "",
}: ParallaxStage3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const xRaw = useMotionValue(0);
  const yRaw = useMotionValue(0);
  const xMid = useSpring(xRaw, { stiffness: 140, damping: 20 });
  const yMid = useSpring(yRaw, { stiffness: 140, damping: 20 });

  const xFar = useMotionValue(0);
  const yFar = useMotionValue(0);
  const xBack = useSpring(xFar, { stiffness: 90, damping: 22 });
  const yBack = useSpring(yFar, { stiffness: 90, damping: 22 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    xRaw.set(dx * 22);
    yRaw.set(dy * 14);
    xFar.set(-dx * 26);
    yFar.set(-dy * 18);
  };

  const reset = () => {
    xRaw.set(0);
    yRaw.set(0);
    xFar.set(0);
    yFar.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={`perspective-1000 relative overflow-hidden rounded-3xl border px-6 py-5 mb-5 ${className}`}
      style={{
        borderColor: "var(--depth-edge)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      {/* Back plane glowing orbs */}
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { x: xBack, y: yBack }}
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-3xl opacity-55"
      >
        <div className="h-full w-full rounded-full" style={{ backgroundColor: "var(--depth-glow-strong)" }} />
      </motion.div>

      <div className="relative z-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
            {title}
          </p>
          <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
            {subtitle}
          </p>
        </div>

        {/* Foreground floating chips drifting strongest along cursor */}
        <motion.div
          style={reduced ? undefined : { x: xMid, y: yMid }}
          className="flex flex-wrap gap-1.5"
        >
          {chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full border px-3 py-1 text-[10px] font-semibold backdrop-blur-md shadow-sm"
              style={{
                borderColor: "var(--depth-edge)",
                backgroundColor: "var(--depth-face-bg)",
                color: "var(--accent-text)",
              }}
            >
              {chip}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
