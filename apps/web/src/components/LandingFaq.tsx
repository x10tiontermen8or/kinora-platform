"use client";

import React from "react";
import { Accordion3DFold } from "@/components/Accordion3DFold";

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

      <Accordion3DFold items={FAQS} defaultOpenIndex={0} />
    </section>
  );
}
