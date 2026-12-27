"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Briefcase, CheckCircle2, Lock, MapPin, ShieldCheck, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EASE_LUXURY } from "@/components/MotionPrimitives";

interface Opportunity {
  id: string;
  title: string;
  org: string;
  kind: "FREELANCE" | "COBUILD" | "MENTORSHIP";
  budget: string;
  location: string;
  minSwaps: number;
  skills: string[];
  summary: string;
}

const OPPORTUNITIES: Opportunity[] = [
  {
    id: "op-1",
    title: "ESP32 Prototype Enclosure & Firmware Sprint",
    org: "Kinetix Labs · Seed Startup",
    kind: "FREELANCE",
    budget: "₹18,000 fixed",
    location: "Remote · India",
    minSwaps: 3,
    skills: ["Arduino & IoT", "3D CAD & Printing"],
    summary: "Two-week sprint to build and calibrate 3 air-quality demo kits ahead of investor day.",
  },
  {
    id: "op-2",
    title: "Design System Partner for EdTech App",
    org: "Founders Cohort · Bengaluru",
    kind: "COBUILD",
    budget: "Paid + equity option",
    location: "Hybrid · Bengaluru",
    minSwaps: 5,
    skills: ["UI/UX Design", "Motion Design", "Frontend Dev"],
    summary: "Work directly with 2 engineers to craft a clean dark component system from scratch.",
  },
  {
    id: "op-3",
    title: "Weekend Supabase & API Architecture Review",
    org: "Maker Guild · Mumbai",
    kind: "MENTORSHIP",
    budget: "₹6,500 / session",
    location: "Remote",
    minSwaps: 2,
    skills: ["Backend APIs", "Product Strategy"],
    summary: "Audit RLS policies, indexing, and auth flows for 4 early-stage student projects.",
  },
  {
    id: "op-4",
    title: "Launch Reel & Positioning Sprint",
    org: "Orbit Tools",
    kind: "FREELANCE",
    budget: "₹12,000 fixed",
    location: "Remote · India",
    minSwaps: 1,
    skills: ["Video Editing", "Copywriting", "Growth Marketing"],
    summary: "Turn a working beta demo into a crisp 45-second launch clip and landing narrative.",
  },
];

const FILTERS = ["ALL", "FREELANCE", "COBUILD", "MENTORSHIP"] as const;
type Filter = (typeof FILTERS)[number];

export default function OpportunitiesPage() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [applied, setApplied] = useState<string[]>([]);
  const [pitch, setPitch] = useState("");

  const visible = OPPORTUNITIES.filter((o) => filter === "ALL" || o.kind === filter);

  const submitApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setApplied((prev) => [...prev, selected.id]);
    setSelected(null);
    setPitch("");
  };

  return (
    <AppShell
      eyebrow="Opportunities Board"
      title="Paid collaborations unlocked by real proof."
      subtitle="Optional freelance sprints, co-build partnerships, and mentorship — gated by verified swaps instead of inflated résumés."
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300">
          <Lock className="h-3.5 w-3.5" /> Monetization preview
        </span>
      }
    >
      <div className="mb-8 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="opp-filter-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-sky-400/35 bg-sky-500/20"
                />
              )}
              <span className="relative z-10 capitalize">{f.toLowerCase()}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((op, i) => {
          const isApplied = applied.includes(op.id);
          return (
            <motion.div
              key={op.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.05, ease: EASE_LUXURY }}
              className="opportunity-card p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-300">
                    <Briefcase className="h-3 w-3" /> {op.kind}
                  </span>
                  <span className="text-xs font-semibold text-emerald-300 tabular-nums">
                    {op.budget}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-white">{op.title}</h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                  {op.org} · <MapPin className="h-3 w-3" /> {op.location}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{op.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {op.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-white/[0.06] pt-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-violet-300" />
                      Eligibility: {Math.min(11, op.minSwaps)}/{op.minSwaps} verified swaps
                    </span>
                    <span className="text-emerald-300 font-medium">Unlocked</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-emerald-400" />
                  </div>
                </div>
                <div className="flex justify-end">

                <button
                  disabled={isApplied}
                  onClick={() => setSelected(op)}
                  className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    isApplied
                      ? "border border-emerald-400/30 bg-emerald-500/12 text-emerald-300 cursor-default"
                      : "bg-white text-[#05070D] hover:bg-violet-100"
                  }`}
                >
                  {isApplied ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Applied
                    </>
                  ) : (
                    <>
                      Apply <ArrowUpRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={submitApply}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="glass-panel w-full max-w-md rounded-3xl p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-sky-300">
                    Apply with Proof Portfolio
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-white">{selected.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-400">
                Your public proof portfolio (<span className="text-violet-300">/u/gaurav</span>) will
                be attached automatically.
              </p>
              <textarea
                rows={3}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Share a quick note on your approach and availability..."
                className="mt-3 w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400/50 resize-none"
              />
              <button
                type="submit"
                className="btn-sheen mt-4 w-full rounded-full bg-white py-2.5 text-sm font-semibold text-[#05070D] hover:bg-violet-100 cursor-pointer"
              >
                Send application
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
