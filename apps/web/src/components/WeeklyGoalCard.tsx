"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Database, Flame, Minus, Plus, Target } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { loadUserPreferences, saveUserPreferences } from "@/lib/useUserSync";

const STORAGE_KEY = "kinora-weekly-goal-v1";
const RADIUS = 32;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Editable weekly session goal ring synced to Supabase user_preferences when signed in. */
export function WeeklyGoalCard({ initialCompleted = 2 }: { initialCompleted?: number }) {
  const { user } = useAuth();
  const [goal, setGoal] = useState(4);
  const [done, setDone] = useState(initialCompleted);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { goal?: number; done?: number };
        if (typeof parsed.goal === "number" && parsed.goal >= 1 && parsed.goal <= 14) setGoal(parsed.goal);
        if (typeof parsed.done === "number" && parsed.done >= 0 && parsed.done <= 30) setDone(parsed.done);
      }
    } catch {
      // Ignore
    }
    if (!user) return;
    void loadUserPreferences(user.id).then((prefs) => {
      if (prefs) {
        if (typeof prefs.weekly_goal === "number") setGoal(prefs.weekly_goal);
        if (typeof prefs.weekly_completed === "number") setDone(prefs.weekly_completed);
        setSynced(true);
      }
    });
  }, [user]);

  const persist = (nextGoal: number, nextDone: number) => {
    setGoal(nextGoal);
    setDone(nextDone);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ goal: nextGoal, done: nextDone }));
    } catch {
      // Ignore
    }
    if (user) {
      void saveUserPreferences(user.id, { weekly_goal: nextGoal, weekly_completed: nextDone }).then(() =>
        setSynced(true),
      );
    }
  };

  const ratio = Math.min(1, done / Math.max(1, goal));
  const offset = CIRCUMFERENCE * (1 - ratio);
  const met = done >= goal;

  return (
    <div className="surface-card rounded-2xl p-5 flex flex-col gap-4 justify-between">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden="true">
            <circle cx="40" cy="40" r={RADIUS} fill="none" stroke="var(--border-subtle)" strokeWidth="6" />
            <motion.circle
              cx="40"
              cy="40"
              r={RADIUS}
              fill="none"
              stroke={met ? "#10b981" : "var(--accent)"}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              initial={{ strokeDashoffset: CIRCUMFERENCE }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-semibold tabular-nums leading-none" style={{ color: "var(--text-primary)" }}>
              {done}/{goal}
            </span>
            <span className="text-[9px] uppercase tracking-wider mt-0.5" style={{ color: "var(--text-muted)" }}>
              Week
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Target className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Weekly Learning Velocity
            </h3>
            {synced && (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-500">
                <Database className="h-2.5 w-2.5" /> Synced
              </span>
            )}
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {met
              ? "Target hit this week — keep your streak alive!"
              : `${goal - done} more ${goal - done === 1 ? "session" : "sessions"} to hit your weekly target.`}
          </p>
          <div className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}>
            <Flame className="h-3 w-3" /> {done > 0 ? `${Math.min(7, done + 1)}-day momentum` : "Start today"}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px]" style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}>
          <span>Goal</span>
          <button
            type="button"
            onClick={() => persist(Math.max(1, goal - 1), done)}
            className="rounded-full p-0.5 cursor-pointer hover:bg-[var(--bg-hover)]"
            aria-label="Decrease weekly goal"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-4 text-center font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{goal}</span>
          <button
            type="button"
            onClick={() => persist(Math.min(14, goal + 1), done)}
            className="rounded-full p-0.5 cursor-pointer hover:bg-[var(--bg-hover)]"
            aria-label="Increase weekly goal"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => persist(goal, Math.min(30, done + 1))}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-white cursor-pointer transition-opacity hover:opacity-90"
          style={{ backgroundColor: "var(--accent)" }}
        >
          <Plus className="h-3.5 w-3.5" /> Log session
        </button>
      </div>
    </div>
  );
}
