"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Award, Briefcase, Users } from "lucide-react";

const STORY_STEPS = [
  {
    icon: Users,
    step: "01 · Community",
    title: "Match by complementary ability",
    copy: "Offer what you know, request what you need, and unlock 1:1 or 3-way circular loops with transparent fit scores.",
  },
  {
    icon: Award,
    step: "02 · Proof",
    title: "Ship real work, not empty badges",
    copy: "Every completed exchange and GitHub/Figma mission deliverable becomes verifiable proof-of-work on your public profile.",
  },
  {
    icon: Briefcase,
    step: "03 · Opportunities",
    title: "Turn reputation into paid sprints",
    copy: "Trusted builders unlock milestone-escrow collaborations with clean GST breakdowns — completely separate from skill credits.",
  },
];

/**
 * Framer-style scroll-driven sticky showcase using useScroll + useTransform.
 * Scales & parallaxes the ecosystem preview and draws a scroll-synced SVG connector path.
 */
export function ScrollShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const pathLength = useTransform(scrollYProgress, [0.15, 0.78], [0, 1]);
  const previewScale = useTransform(scrollYProgress, [0.1, 0.5, 0.9], [0.94, 1, 0.96]);
  const previewY = useTransform(scrollYProgress, [0.1, 0.9], [28, -24]);

  return (
    <section ref={sectionRef} className="mx-auto max-w-6xl px-4 py-20">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div className="max-w-xl">
          <p
            className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: "var(--accent-text)" }}
          >
            Scroll Story
          </p>
          <h2
            className="text-2xl font-semibold tracking-[-0.03em] md:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            One ecosystem, three connected stages.
          </h2>
        </div>
      </div>

      {/* Scroll-synced SVG connector line across the 3 pillars */}
      <div className="relative">
        <svg
          className="pointer-events-none hidden md:block absolute top-10 inset-x-12 h-6 w-[calc(100%-6rem)]"
          viewBox="0 0 800 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 0 12 C 180 12, 220 12, 400 12 C 580 12, 620 12, 800 12"
            stroke="var(--border-default)"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <motion.path
            d="M 0 12 C 180 12, 220 12, 400 12 C 580 12, 620 12, 800 12"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ pathLength }}
          />
        </svg>

        <motion.div
          style={{ scale: previewScale, y: previewY }}
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {STORY_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="surface-card rounded-2xl p-6 relative z-10">
                <span
                  className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border"
                  style={{
                    borderColor: "var(--border-default)",
                    backgroundColor: "var(--bg-surface-elevated)",
                    color: "var(--accent)",
                  }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: "var(--accent-text)" }}
                >
                  {item.step}
                </p>
                <h3
                  className="mt-2 text-base font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {item.title}
                </h3>
                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.copy}
                </p>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
