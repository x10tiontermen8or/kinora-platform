"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

export const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

export function FadeIn({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.65, delay, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Minimalist semantic card with subtle mouse-tracking spotlight (dark-safe, zero harsh bleed in light mode). */
export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "var(--accent-glow)",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      onMouseMove={(e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.22, ease: EASE_LUXURY }}
      className={`surface-card relative overflow-hidden rounded-2xl ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/** Accessible circular SVG ScoreRing with zero glow artifact in Light Mode. */
export function ScoreRing({
  score,
  size = 56,
  strokeWidth = 4,
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  const color = score >= 85 ? "var(--accent)" : score >= 70 ? "#0284c7" : "#059669";

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Match score ${score} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ring-track)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.85, ease: EASE_LUXURY }}
        />
      </svg>
      <span
        className="absolute text-xs font-semibold tracking-tight tabular-nums"
        style={{ color: "var(--text-primary)" }}
      >
        {score}
      </span>
    </div>
  );
}

/** Breathing minimalist ambient aurora behind the canvas. */
export function AmbientBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
      <div className="bg-grid-subtle absolute inset-0" />
      <motion.div
        animate={{
          x: [0, 30, -15, 0],
          y: [0, -25, 20, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-48 left-[12%] h-[520px] w-[520px] rounded-full bg-violet-600/16 blur-[130px]"
      />
      <motion.div
        animate={{
          x: [0, -28, 18, 0],
          y: [0, 22, -18, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[10%] right-[8%] h-[460px] w-[460px] rounded-full bg-sky-500/12 blur-[130px]"
      />
    </div>
  );
}
