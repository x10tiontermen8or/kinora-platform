"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";

const TOUR_KEY = "kinora-tour-v1-done";

const STEPS = [
  { title: "Instant Command Palette (⌘K)", body: "Press Cmd/Ctrl+K anywhere to jump pages, run quick actions, toggle theme, or search skills." },
  { title: "SmartMatch & 3-Way Loops", body: "Explore reciprocal swaps, swipe through builders on mobile, or compare up to 3 side by side." },
  { title: "Live Zero-Recording Rooms", body: "Meet peers with P2P video, screen share, live whiteboard, code pad, audio waveform & emoji reactions." },
  { title: "Dual-Mood Theme Switch", body: "Dark mode glows warm orange; Light mode glows crisp purple. Toggle anytime from the top header!" },
];

/** #12 Interactive First-Visit Onboarding Spotlight Tour (skippable, remembered in localStorage). */
export function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    try {
      const done = localStorage.getItem(TOUR_KEY);
      if (!done && window.location.pathname === "/dashboard") {
        const timer = setTimeout(() => setOpen(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(TOUR_KEY, "1");
    } catch {
      // Ignore storage error
    }
  };

  const current = STEPS[step];

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Quick platform tour"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.96 }}
          transition={KINORA_SPRING}
          className="surface-card fixed bottom-24 left-4 z-[92] w-[min(340px,calc(100vw-2rem))] rounded-2xl p-4 shadow-2xl lg:bottom-6 lg:left-64 no-print"
          style={{ borderColor: "var(--card-hover-border)" }}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-text)" }}>
              <Sparkles className="h-3 w-3" /> Quick tour · {step + 1}/{STEPS.length}
            </span>
            <button type="button" onClick={dismiss} aria-label="Skip tour" className="cursor-pointer opacity-60 hover:opacity-100" style={{ color: "var(--text-secondary)" }}>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <h4 className="mt-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {current.title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {current.body}
          </p>
          <div className="mt-3.5 flex items-center justify-between gap-2">
            <button type="button" onClick={dismiss} className="text-[11px] cursor-pointer hover:underline" style={{ color: "var(--text-muted)" }}>
              Skip
            </button>
            <button
              type="button"
              onClick={() => (step < STEPS.length - 1 ? setStep((s) => s + 1) : dismiss())}
              className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-semibold cursor-pointer"
              style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
            >
              {step < STEPS.length - 1 ? (
                <>Next <ArrowRight className="h-3 w-3" /></>
              ) : (
                "Got it!"
              )}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
