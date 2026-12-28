"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { KINORA_EASE } from "@/lib/motion";

const FAQS = [
  {
    q: "Are KINORA skill credits withdrawable cash?",
    a: "No. Skill credits are strictly non-cash community units recorded on an immutable Postgres ledger for fair skill swaps. Paid collaborations use a separate milestone escrow flow in INR.",
  },
  {
    q: "How does 3-way circular matching work?",
    a: "If you teach Arduino to Rohan, Rohan teaches Growth to Ananya, and Ananya teaches UI/UX to you, SmartMatch proposes the loop. Nothing commits until all 3 participants accept.",
  },
  {
    q: "How is proof of work verified?",
    a: "Completed exchanges require mutual confirmation, and mission deliverables can be auto-verified directly from public GitHub PRs, repositories, or Figma links.",
  },
  {
    q: "How do I unlock paid opportunities?",
    a: "Each paid project lists a clear trust threshold (like completed verified swaps or shipped deliverables) so opportunities reward real reliability instead of inflated résumés.",
  },
];

export function LandingFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-20">
      <div className="mb-8 text-center">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: "var(--accent-text)" }}
        >
          FAQ
        </p>
        <h2
          className="mt-2 text-2xl font-semibold tracking-[-0.03em] md:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Clear rules before you start.
        </h2>
      </div>

      <div className="space-y-2.5">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={item.q}
              className="surface-card overflow-hidden rounded-2xl border"
              style={{ borderColor: open ? "var(--accent)" : "var(--border-subtle)" }}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
              >
                <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {item.q}
                </span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 transition-transform duration-200"
                  style={{
                    color: "var(--text-muted)",
                    transform: open ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                />
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: KINORA_EASE }}
                    className="overflow-hidden"
                  >
                    <p
                      className="px-5 pb-4 text-xs leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
