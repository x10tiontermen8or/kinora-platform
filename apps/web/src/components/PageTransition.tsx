"use client";

import React from "react";
import { motion } from "framer-motion";
import { KINORA_EASE } from "@/lib/motion";

/**
 * Smooth entrance choreography for AppShell route content.
 * Keeps motion restrained and crisp across Light and Dark modes.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: KINORA_EASE }}
    >
      {children}
    </motion.div>
  );
}
