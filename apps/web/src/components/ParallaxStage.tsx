"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/** Scroll-linked parallax depth plane shifting gently as the viewport scrolls past. */
export function ParallaxStage({
  children,
  offset = 36,
  className = "",
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
