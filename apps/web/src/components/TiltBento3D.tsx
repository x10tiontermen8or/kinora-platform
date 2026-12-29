"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Subtle 3D tilt wrapper for dashboard hero cards and KPI widgets.
 * Pops forward gently in Z-space on hover with theme-aware depth glow.
 */
export function TiltBento3D({
  children,
  className = "",
  maxTilt = 6,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);

  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rotateX = useSpring(rxRaw, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(ryRaw, { stiffness: 260, damping: 24 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rxRaw.set(-py * maxTilt * 2);
    ryRaw.set(px * maxTilt * 2);
  };

  const reset = () => {
    setActive(false);
    rxRaw.set(0);
    ryRaw.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseEnter={() => setActive(true)}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={`perspective-1000 ${className}`}
    >
      <motion.div
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={{ scale: active && !reduced ? 1.015 : 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
