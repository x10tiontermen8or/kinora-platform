"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { KINORA_EASE } from "@/lib/motion";

/**
 * 3D Perspective Hinged Entrance Wrapper.
 * Cards swing gently forward from a bottom hinge (rotateX) on mount or scroll-into-view.
 */
export function OrigamiDrawer3D({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <div className={`perspective-1000 ${className}`}>
      <motion.div
        initial={
          reduced
            ? { opacity: 0.94 }
            : { opacity: 0.9, rotateX: -14, y: 12, transformOrigin: "bottom center" }
        }
        whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        whileHover={reduced ? undefined : { y: -4, rotateX: 2 }}
        transition={{ duration: 0.42, delay, ease: KINORA_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}
