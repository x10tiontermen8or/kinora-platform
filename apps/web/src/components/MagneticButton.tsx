"use client";

import React, { useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { KINORA_SPRING } from "@/lib/motion";

/**
 * Framer-style magnetic hover wrapper for hero CTAs and primary buttons.
 * Respects prefers-reduced-motion automatically.
 */
export function MagneticButton({
  children,
  className = "",
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);

  const x = useSpring(0, KINORA_SPRING);
  const y = useSpring(0, KINORA_SPRING);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
    setActive(true);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
    setActive(false);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`inline-block ${active ? "will-change-transform" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}
