"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/**
 * #7 Scroll-Linked Storytelling Rail
 * Precision spring-smoothed reading progress indicator anchored to the top viewport edge.
 */
export function ScrollStoryRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: "0% 50%",
        backgroundColor: "var(--accent)",
      }}
      className="fixed top-0 inset-x-0 z-[100] h-[2px] pointer-events-none"
    />
  );
}
