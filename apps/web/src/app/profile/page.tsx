"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Award, CheckCircle2, MapPin, Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { CURRENT_USER, MASTER_SKILLS, PROOF_RECORDS } from "@/lib/mock-data";

export default function ProfilePage() {
  const [offered, setOffered] = useState(CURRENT_USER.skillsOffered.map((s) => s.skillName));
  const [needed, setNeeded] = useState(CURRENT_USER.skillsNeeded.map((s) => s.skillName));
  const [picking, setPicking] = useState<"OFFER" | "NEED" | null>(null);

  const rep = CURRENT_USER.reputation;
  const axes = [
    { label: "Reliability", value: rep.reliability, color: "bg-violet-400" },
    { label: "Communication", value: rep.communication, color: "bg-sky-400" },
    { label: "Skill usefulness", value: rep.skillUsefulness, color: "bg-emerald-400" },
    { label: "Task completion", value: rep.taskCompletion, color: "bg-indigo-400" },
    { label: "Collaboration", value: rep.collaboration, color: "bg-fuchsia-400" },
  ];

  const availableToAdd = MASTER_SKILLS.map((s) => s.name).filter((name) =>
    picking === "OFFER" ? !offered.includes(name) : !needed.includes(name),
  );

  return (
    <AppShell
      eyebrow="Identity & Proof"
      title={CURRENT_USER.fullName}
      subtitle={`${CURRENT_USER.location} · @${CURRENT_USER.username} · ${rep.completedCount} verified collaborations`}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: bio + skill graph */}
        <div className="lg:col-span-7 space-y-6">
          <SpotlightCard className="p-6">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${CURRENT_USER.accentGradient} text-lg font-semibold text-white shadow-lg`}
              >
                {CURRENT_USER.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-white">{CURRENT_USER.fullName}</h2>
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" /> {CURRENT_USER.location} ·{" "}
                  {CURRENT_USER.mode.toLowerCase()}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{CURRENT_USER.bio}</p>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6 space-y-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Skills I offer</h3>
                <button
                  onClick={() => setPicking(picking === "OFFER" ? null : "OFFER")}
                  className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {offered.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/25 bg-violet-500/12 px-3 py-1 text-xs text-violet-100"
                  >
                    {skill}
                    <button
                      onClick={() => setOffered((p) => p.filter((x) => x !== skill))}
                      className="text-violet-300/70 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-white/[0.06] pt-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Skills I want to learn</h3>
                <button
                  onClick={() => setPicking(picking === "NEED" ? null : "NEED")}
                  className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {needed.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs text-sky-100"
                  >
                    {skill}
                    <button
                      onClick={() => setNeeded((p) => p.filter((x) => x !== skill))}
                      className="text-sky-300/70 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {picking && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/10 bg-black/30 p-3.5"
              >
                <p className="text-[11px] text-slate-400 mb-2">
                  Pick a skill to add to {picking === "OFFER" ? "offered" : "wanted"}:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableToAdd.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        if (picking === "OFFER") setOffered((p) => [...p, s]);
                        else setNeeded((p) => [...p, s]);
                        setPicking(null);
                      }}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 hover:border-violet-400/40 hover:text-white cursor-pointer"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </SpotlightCard>
        </div>

        {/* Right column: 5-axis reputation + proof of work */}
        <div className="lg:col-span-5 space-y-6">
          <SpotlightCard className="p-6">
            <h3 className="text-sm font-semibold text-white mb-4">Multi-axis reputation</h3>
            <div className="space-y-4">
              {axes.map((a, idx) => (
                <div key={a.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">{a.label}</span>
                    <span className="tabular-nums text-white font-medium">{a.value}/100</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${a.value}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.08, ease: EASE_LUXURY }}
                      className={`h-full rounded-full ${a.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Verified proof of work</h3>
            </div>
            <div className="space-y-3">
              {PROOF_RECORDS.map((pr) => (
                <div
                  key={pr.id}
                  className="rounded-xl border border-white/[0.06] bg-black/25 p-3.5"
                >
                  <p className="text-xs font-semibold text-white">{pr.title}</p>
                  <p className="mt-1 text-[11px] text-emerald-300/90">{pr.verifiedBy}</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                    <span>{pr.skills.join(" · ")}</span>
                    <span>{pr.completedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </AppShell>
  );
}
