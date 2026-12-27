"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/** Sleek scroll-linked progress rail pinned to the top edge of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[100] h-[2px] origin-left bg-gradient-to-r from-violet-500 via-sky-400 to-emerald-400 pointer-events-none"
    />
  );
}
