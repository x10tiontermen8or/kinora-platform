"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Award, Calendar, CheckCircle2, Database, Trophy, Users, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { KINORA_SPRING } from "@/lib/motion";
import { AppShell } from "@/components/AppShell";
import { CardSkeleton } from "@/components/Skeletons";
import { Badge, Button, ErrorBanner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { createClient } from "@/lib/supabase/client";

interface BountyRow {
  id: string;
  sponsor_name: string;
  title: string;
  prize_amount_inr: number;
  required_skills: string[];
  deadline: string | null;
  status: string;
}

export default function BountiesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [bounties, setBounties] = useState<BountyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState<string[]>([]);
  const [teamTarget, setTeamTarget] = useState<BountyRow | null>(null);
  const [teamName, setTeamName] = useState("");
  const [myRole, setMyRole] = useState("Full-Stack Builder");

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("bounties")
      .select("id, sponsor_name, title, prize_amount_inr, required_skills, deadline, status")
      .order("prize_amount_inr", { ascending: false });
    setLoading(false);
    if (err) {
      setError(`Could not load bounties: ${err.message}`);
      return;
    }
    setBounties((data ?? []) as BountyRow[]);
  }, [supabase]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPool = bounties.reduce((sum, b) => sum + Number(b.prize_amount_inr), 0);

  return (
    <AppShell
      eyebrow="Sponsored Bounties & Hackathons"
      title="Hack real startup problems. Split real rewards."
      subtitle="Companies fund escrow prize pools; KINORA matches balanced teams and distributes milestone splits transparently."
      action={
        <div className="flex items-center gap-2">
          <Badge tone="success">
            <Database className="h-3 w-3" /> Live
          </Badge>
          <Badge tone="accent">
            <Trophy className="h-3 w-3" /> ₹{totalPool.toLocaleString("en-IN")} Pools
          </Badge>
        </div>
      }
    >
      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bounties.map((b) => {
            const joined = registered.includes(b.id);
            const due = b.deadline
              ? new Date(b.deadline).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
              : "Open";
            return (
              <article
                key={b.id}
                className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="accent">
                      <Award className="h-3 w-3" /> ₹{Number(b.prize_amount_inr).toLocaleString("en-IN")}
                    </Badge>
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                      {b.sponsor_name}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    {b.title}
                  </h2>
                  <p className="flex items-center gap-2 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    <Calendar className="h-3 w-3" /> Due {due} · Status: {b.status}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(b.required_skills ?? []).map((s) => (
                      <Badge key={s}>{s}</Badge>
                    ))}
                  </div>
                </div>

                <Button
                  variant={joined ? "secondary" : "primary"}
                  onClick={() => {
                    if (!joined) setTeamTarget(b);
                  }}
                >
                  {joined ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Registered
                    </>
                  ) : (
                    "Form team & enter"
                  )}
                </Button>
              </article>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {teamTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTeamTarget(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                if (!teamName.trim()) return;
                setRegistered((p) => (p.includes(teamTarget.id) ? p : [...p, teamTarget.id]));
                toast(`Team "${teamName.trim()}" entered "${teamTarget.title}" as ${myRole}!`, "success");
                setTeamName("");
                setTeamTarget(null);
              }}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={KINORA_SPRING}
              className="surface-card w-full max-w-sm rounded-2xl p-6 space-y-3.5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    <Users className="h-4 w-4" style={{ color: "var(--accent)" }} /> Enter Hackathon
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    {teamTarget.title}
                  </p>
                </div>
                <button type="button" onClick={() => setTeamTarget(null)} className="p-1.5 rounded-lg cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Team name (e.g. Circuit Breakers)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <input
                value={myRole}
                onChange={(e) => setMyRole(e.target.value)}
                placeholder="Your role (e.g. Hardware, UI/UX, Backend)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                className="w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer hover:opacity-90"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                Register team
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
