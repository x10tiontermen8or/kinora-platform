"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

interface ExtrudedHeroTitleProps {
  kicker?: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  className?: string;
}

/**
 * Multi-plane 3D extruded typography block that subtly tilts toward the pointer,
 * casting a stepped volumetric depth shadow in Dark (orange) and Light (purple).
 */
export function ExtrudedHeroTitle({
  kicker,
  title,
  highlight,
  subtitle,
  className = "",
}: ExtrudedHeroTitleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rotateX = useSpring(rxRaw, { stiffness: 200, damping: 22 });
  const rotateY = useSpring(ryRaw, { stiffness: 200, damping: 22 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rxRaw.set(-py * 12);
    ryRaw.set(px * 14);
  };

  const reset = () => {
    rxRaw.set(0);
    ryRaw.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className={`perspective-1000 text-center ${className}`}
    >
      <motion.div
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="inline-block"
      >
        {kicker && (
          <p
            className="editorial-kicker mb-3 inline-flex items-center rounded-full border px-3 py-1"
            style={{
              borderColor: "var(--depth-edge)",
              backgroundColor: "var(--bg-surface-elevated)",
              color: "var(--accent-text)",
              transform: reduced ? undefined : "translateZ(26px)",
            }}
          >
            {kicker}
          </p>
        )}
        <h2
          className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl md:text-5xl leading-[1.08]"
          style={{
            color: "var(--text-primary)",
            transform: reduced ? undefined : "translateZ(42px)",
          }}
        >
          {title}{" "}
          {highlight && (
            <span
              className="text-extrude-3d inline-block"
              style={{ color: "var(--accent)" }}
            >
              {highlight}
            </span>
          )}
        </h2>
        {subtitle && (
          <p
            className="mx-auto mt-3 max-w-xl text-sm leading-relaxed"
            style={{
              color: "var(--text-secondary)",
              transform: reduced ? undefined : "translateZ(18px)",
            }}
          >
            {subtitle}
          </p>
        )}
      </motion.div>
    </div>
  );
}
