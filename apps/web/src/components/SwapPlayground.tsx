"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { CANDIDATE_PROFILES } from "@/lib/mock-data";
import { EASE_LUXURY, ScoreRing, SpotlightCard } from "./MotionPrimitives";

const TEACH_OPTIONS = ["Arduino & IoT", "Backend APIs", "PCB Design", "Frontend Dev", "UI/UX Design"];
const LEARN_OPTIONS = ["UI/UX Design", "Growth Marketing", "Motion Design", "3D CAD & Printing", "Android / Expo"];

export function SwapPlayground() {
  const [teach, setTeach] = useState(TEACH_OPTIONS[0]);
  const [learn, setLearn] = useState(LEARN_OPTIONS[0]);

  const result = useMemo(() => {
    const exact = CANDIDATE_PROFILES.find(
      (p) =>
        p.skillsOffered.some((s) => s.skillName === learn) &&
        p.skillsNeeded.some((s) => s.skillName === teach),
    );
    const partial = CANDIDATE_PROFILES.find((p) =>
      p.skillsOffered.some((s) => s.skillName === learn),
    );
    const pick = exact ?? partial ?? CANDIDATE_PROFILES[0];
    const score = exact ? 94 : partial ? 79 : 68;
    const label = exact
      ? `Mutual swap found! ${pick.fullName} offers ${learn} and wants ${teach}.`
      : `Credit match found! ${pick.fullName} teaches ${learn} (use earned credits).`;
    return { pick, score, label, isMutual: Boolean(exact) };
  }, [teach, learn]);

  return (
    <SpotlightCard className="p-6 md:p-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-violet-300/90 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Demo
            </p>
            <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-white">
              Try matching before you even sign up.
            </h3>
          </div>

          <div>
            <p className="text-xs text-slate-400 mb-2">I can teach</p>
            <div className="flex flex-wrap gap-1.5">
              {TEACH_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setTeach(s)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    teach === s
                      ? "bg-violet-500 text-white"
                      : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-400 mb-2">I want to learn</p>
            <div className="flex flex-wrap gap-1.5">
              {LEARN_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setLearn(s)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    learn === s
                      ? "bg-sky-500 text-[#05070D]"
                      : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <motion.div
          key={`${teach}-${learn}`}
          initial={{ opacity: 0.6, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, ease: EASE_LUXURY }}
          className="lg:col-span-5 rounded-2xl border border-white/10 bg-black/35 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${result.pick.accentGradient} text-xs font-semibold text-white`}
              >
                {result.pick.initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{result.pick.fullName}</p>
                <p className="text-[11px] text-slate-400">{result.pick.location}</p>
              </div>
            </div>
            <ScoreRing score={result.score} size={50} strokeWidth={3.5} />
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-300">{result.label}</p>
          <Link
            href={`/onboarding?teach=${encodeURIComponent(teach)}&learn=${encodeURIComponent(learn)}`}
            onClick={() => {
              try {
                localStorage.setItem("kinora-playground-skills", JSON.stringify({ teach, learn }));
              } catch {}
            }}
            className="btn-sheen mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-semibold text-[#05070D] hover:bg-violet-100"
          >
            Start 60-second setup <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </div>
    </SpotlightCard>
  );
}
