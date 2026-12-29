"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { BRAND } from "@kinora/config";
import { AmbientBackdrop, EASE_LUXURY } from "@/components/MotionPrimitives";
import { ScrollCircuitTimeline } from "@/components/ScrollCircuitTimeline";
import { ScrollStoryStage } from "@/components/ScrollStoryStage";

export default function ManifestoPage() {
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <AmbientBackdrop />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE_LUXURY }}
        className="mx-auto max-w-3xl"
      >
        <div
          className="mb-8 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{
            borderColor: "var(--border-default)",
            backgroundColor: "var(--bg-surface)",
            color: "var(--accent-text)",
          }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {BRAND.name} · Founder Manifesto
        </div>

        <blockquote
          className="text-3xl font-normal leading-[1.3] tracking-[-0.03em] sm:text-4xl md:text-5xl"
          style={{ color: "var(--text-primary)" }}
        >
          Courses give you videos.{" "}
          <span
            className="italic"
            style={{
              fontFamily: "var(--font-serif), Georgia, serif",
              color: "var(--accent)",
            }}
          >
            People
          </span>{" "}
          give you momentum. Every time you trade what you know for what you need, you walk away
          with a new skill, a collaborator, and{" "}
          <span
            className="italic"
            style={{
              fontFamily: "var(--font-serif), Georgia, serif",
              color: "var(--accent)",
            }}
          >
            proof
          </span>{" "}
          you actually built it.
        </blockquote>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mx-auto mt-8 max-w-lg text-sm leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          You&apos;re in. Trade skills directly, close 3-way loops, ship real missions, and build a
          portfolio that speaks louder than a résumé.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5, ease: EASE_LUXURY }}
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--btn-primary-bg)",
              color: "var(--btn-primary-text)",
            }}
          >
            Enter dashboard <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            Finish 60s setup
          </Link>
        </motion.div>
      </motion.div>

      <div className="mx-auto w-full max-w-5xl text-left">
        <ScrollStoryStage />
        <ScrollCircuitTimeline />
      </div>
    </div>
  );
}
