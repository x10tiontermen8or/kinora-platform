"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

interface Card3DPopOutProps {
  children: React.ReactNode;
  /** Floating badge/element that pops further forward in Z-space on hover. */
  popOutHeader?: React.ReactNode;
  className?: string;
  /** Max tilt angle in degrees. */
  maxTilt?: number;
  /** Perspective depth in pixels. */
  perspective?: number;
  /** Extra hover lift scale. */
  popScale?: number;
}

/**
 * True CSS-3D pop-out card with spring-tracked rotateX/rotateY tilt,
 * multi-plane translateZ extrusion, dynamic cursor specular sheen,
 * and Dark (orange) / Light (soft purple) depth glow.
 */
export function Card3DPopOut({
  children,
  popOutHeader,
  className = "",
  maxTilt = 12,
  perspective = 1100,
  popScale = 1.03,
}: Card3DPopOutProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const gxRaw = useMotionValue(50);
  const gyRaw = useMotionValue(50);

  const rotateX = useSpring(rxRaw, { stiffness: 260, damping: 24, mass: 0.7 });
  const rotateY = useSpring(ryRaw, { stiffness: 260, damping: 24, mass: 0.7 });
  const gx = useSpring(gxRaw, { stiffness: 220, damping: 28 });
  const gy = useSpring(gyRaw, { stiffness: 220, damping: 28 });

  const glareBg = useMotionTemplate`radial-gradient(280px circle at ${gx}% ${gy}%, rgba(255,255,255,0.16), transparent 62%)`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rxRaw.set((0.5 - py) * maxTilt * 2);
    ryRaw.set((px - 0.5) * maxTilt * 2);
    gxRaw.set(px * 100);
    gyRaw.set(py * 100);
  };

  const onLeave = () => {
    setHovered(false);
    rxRaw.set(0);
    ryRaw.set(0);
    gxRaw.set(50);
    gyRaw.set(50);
  };

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative"
      style={{ perspective: `${perspective}px` }}
    >
      <motion.div
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={{
          scale: hovered && !reduced ? popScale : 1,
          y: hovered && !reduced ? -6 : 0,
        }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className={`depth-card-3d relative rounded-2xl border p-5 ${className}`}
      >
        <div
          className="absolute inset-0 rounded-2xl -z-10"
          style={{
            backgroundColor: "var(--bg-surface)",
            transform: "translateZ(-1px)",
          }}
        />

        {/* Specular glare sweeping smoothly across tilted plane */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
          style={{
            background: glareBg,
            opacity: hovered && !reduced ? 1 : 0,
            transition: "opacity 240ms ease",
          }}
        />

        {popOutHeader && (
          <motion.div
            className="relative mb-3"
            animate={
              reduced
                ? undefined
                : { z: hovered ? 44 : 14, y: hovered ? -6 : 0 }
            }
            transition={{ type: "spring", stiffness: 340, damping: 24 }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {popOutHeader}
          </motion.div>
        )}

        <motion.div
          className="relative"
          animate={reduced ? undefined : { z: hovered ? 22 : 0 }}
          transition={{ type: "spring", stiffness: 340, damping: 26 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
