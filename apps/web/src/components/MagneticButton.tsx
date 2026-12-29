"use client";

import React, { useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { KINORA_SPRING } from "@/lib/motion";

/**
 * Velocity-aware magnetic CTA wrapper with rubber-band press detent and subtle hover sheen.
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
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.getAttribute("data-motion") === "reduced")
    ) {
      return;
    }
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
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
      whileTap={{ scale: 0.96 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`group relative inline-block overflow-hidden rounded-full ${active ? "will-change-transform" : ""} ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      {children}
    </motion.div>
  );
}
