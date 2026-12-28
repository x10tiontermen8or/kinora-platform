"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { AmbientBackdrop, EASE_LUXURY } from "@/components/MotionPrimitives";
import { OnboardingSkillGraph } from "@/components/OnboardingSkillGraph";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { MASTER_SKILLS } from "@/lib/mock-data";

const SLOTS = ["Mon · Eve", "Tue · Eve", "Thu · Eve", "Sat · Aft", "Sun · Morn"];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [city, setCity] = useState("Bengaluru, IN");
  const [offered, setOffered] = useState<string[]>(["Arduino & IoT"]);
  const [needed, setNeeded] = useState<string[]>(["UI/UX Design"]);
  const [slots, setSlots] = useState<string[]>(["Thu · Eve", "Sat · Aft"]);
  const [tz, setTz] = useState("UTC");

  useEffect(() => {
    try {
      setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
      const params = new URLSearchParams(window.location.search);
      const qTeach = params.get("teach");
      const qLearn = params.get("learn");
      if (qTeach) setOffered([qTeach]);
      if (qLearn) setNeeded([qLearn]);
      if (!qTeach && !qLearn) {
        const raw = localStorage.getItem("kinora-playground-skills");
        if (raw) {
          const parsed = JSON.parse(raw) as { teach?: string; learn?: string };
          if (parsed.teach) setOffered([parsed.teach]);
          if (parsed.learn) setNeeded([parsed.learn]);
        }
      }
    } catch {}
  }, []);

  const toggle = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const finish = async () => {
    if (supabase && user && name.trim()) {
      await supabase
        .from("profiles")
        .update({ full_name: name.trim(), location: city.trim() })
        .eq("id", user.id);
    }
    router.push("/discover");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <AmbientBackdrop />
      <div className="glass-panel w-full max-w-xl rounded-3xl p-7 md:p-9">
        {/* Progress bar */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            Step {step + 1} of 3
          </div>
          <div className="flex gap-1.5 w-32">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? "bg-violet-400" : "bg-white/10"
                }`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="s0"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: EASE_LUXURY }}
              className="space-y-4"
            >
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                First, tell us who you are.
              </h1>
              <p className="text-sm text-slate-400">
                Takes under 60 seconds — we&apos;ll drop you right into your top matches.
              </p>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City / Campus hub"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-violet-400/50"
              />
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="s1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: EASE_LUXURY }}
              className="space-y-5"
            >
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                Pick what you offer &amp; want.
              </h1>
              <OnboardingSkillGraph
                offered={offered}
                needed={needed}
                onToggle={(skill, kind) =>
                  kind === "OFFER"
                    ? toggle(offered, setOffered, skill)
                    : toggle(needed, setNeeded, skill)
                }
              />
              <div>
                <p className="text-xs text-violet-300 mb-2">Skills I can teach</p>
                <div className="flex flex-wrap gap-1.5">
                  {MASTER_SKILLS.slice(0, 10).map((s) => (
                    <button
                      key={s.id}
                      onClick={() => toggle(offered, setOffered, s.name)}
                      className={`rounded-full px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                        offered.includes(s.name)
                          ? "bg-violet-500 text-white"
                          : "border border-white/10 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-sky-300 mb-2">Skills I want to learn</p>
                <div className="flex flex-wrap gap-1.5">
                  {MASTER_SKILLS.slice(0, 10).map((s) => (
                    <button
                      key={s.id}
                      onClick={() => toggle(needed, setNeeded, s.name)}
                      className={`rounded-full px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                        needed.includes(s.name)
                          ? "bg-sky-500 text-[#05070D] font-medium"
                          : "border border-white/10 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="s2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: EASE_LUXURY }}
              className="space-y-4"
            >
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                When are you free to swap?
              </h1>
              <p className="text-sm text-slate-400">
                SmartMatch prioritizes builders with overlapping time slots (stored in UTC · detected{" "}
                <span className="text-emerald-300 font-medium">{tz}</span>).
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {SLOTS.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => toggle(slots, setSlots, slot)}
                    className={`rounded-full px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      slots.includes(slot)
                        ? "bg-emerald-500/20 border border-emerald-400/40 text-emerald-200"
                        : "border border-white/10 text-slate-300 hover:border-white/25"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav footer */}
        <div className="mt-8 flex items-center justify-between border-t border-white/[0.06] pt-5">
          <button
            onClick={() => (step === 0 ? router.push("/") : setStep(step - 1))}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {step === 0 ? "Back home" : "Previous"}
          </button>

          {step < 2 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#05070D] hover:bg-violet-100 cursor-pointer"
            >
              Continue <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={finish}
              className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#05070D] hover:bg-violet-100 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" /> See my matches
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
