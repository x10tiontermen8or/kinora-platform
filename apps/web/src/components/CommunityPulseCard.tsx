"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, CheckCircle2, Database } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { createClient } from "@/lib/supabase/client";

const STORAGE_KEY = "kinora-community-poll-v1";

interface PollOption {
  id: string;
  label: string;
}

const FALLBACK_OPTIONS: PollOption[] = [
  { id: "hardware", label: "ESP32 & Hardware Sprint" },
  { id: "design", label: "Design Systems & Framer Motion" },
  { id: "ai", label: "AI Agents & Prompt Engineering" },
  { id: "growth", label: "Indie Launch & First 100 Users" },
];

/** DB-backed community poll (public.community_polls + public.poll_votes) with guest fallback. */
export function CommunityPulseCard() {
  const supabase = useMemo(() => createClient(), []);
  const { user, openAuth } = useAuth();
  const [pollId, setPollId] = useState<string | null>(null);
  const [question, setQuestion] = useState("Next Weekend Skill-Drop Poll");
  const [options, setOptions] = useState<PollOption[]>(FALLBACK_OPTIONS);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [myVote, setMyVote] = useState<string | null>(null);
  const [live, setLive] = useState(false);

  const loadPoll = useCallback(async () => {
    if (!supabase) return;
    const { data: poll } = await supabase
      .from("community_polls")
      .select("id, question, options")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!poll) return;
    setPollId(poll.id);
    setQuestion(poll.question);
    if (Array.isArray(poll.options)) setOptions(poll.options as PollOption[]);
    setLive(true);

    const { data: votes } = await supabase
      .from("poll_votes")
      .select("option_id, user_id")
      .eq("poll_id", poll.id);

    const tally: Record<string, number> = {};
    let mine: string | null = null;
    for (const v of votes ?? []) {
      tally[v.option_id] = (tally[v.option_id] ?? 0) + 1;
      if (user && v.user_id === user.id) mine = v.option_id;
    }
    setCounts(tally);
    if (user) setMyVote(mine);
  }, [supabase, user]);

  useEffect(() => {
    void loadPoll();
    if (!user) {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) setMyVote(saved);
      } catch {
        // Ignore
      }
    }
  }, [loadPoll, user]);

  const castVote = async (optionId: string) => {
    if (live && pollId && supabase) {
      if (!user) {
        openAuth("signin");
        return;
      }
      if (myVote === optionId) {
        await supabase.from("poll_votes").delete().eq("poll_id", pollId).eq("user_id", user.id);
      } else {
        await supabase
          .from("poll_votes")
          .upsert({ poll_id: pollId, user_id: user.id, option_id: optionId }, { onConflict: "poll_id,user_id" });
      }
      await loadPoll();
      return;
    }

    const next = myVote === optionId ? null : optionId;
    setMyVote(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, next);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const totalVotes = live
    ? Object.values(counts).reduce((s, n) => s + n, 0)
    : myVote
      ? 1
      : 0;

  return (
    <div className="surface-card rounded-2xl p-5 mb-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" style={{ color: "var(--accent)" }} />
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {question}
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-medium" style={{ color: live ? "#10b981" : "var(--text-muted)" }}>
          {live && <Database className="h-3 w-3" />}
          {live ? `Live DB · ${totalVotes} ${totalVotes === 1 ? "vote" : "votes"}` : `Preview · ${totalVotes} vote`}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((opt) => {
          const votes = live ? (counts[opt.id] ?? 0) : myVote === opt.id ? 1 : 0;
          const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
          const selected = myVote === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => void castVote(opt.id)}
              className="relative overflow-hidden rounded-xl border p-3 text-left cursor-pointer transition-colors"
              style={{
                borderColor: selected ? "var(--accent)" : "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0"
                style={{
                  backgroundColor: selected ? "var(--accent-soft)" : "var(--bg-hover)",
                  opacity: selected ? 1 : 0.65,
                }}
              />
              <div className="relative flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: "var(--text-primary)" }}>
                  {selected && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />}
                  {opt.label}
                </span>
                <span className="font-semibold tabular-nums" style={{ color: selected ? "var(--accent)" : "var(--text-muted)" }}>
                  {votes} ({pct}%)
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
