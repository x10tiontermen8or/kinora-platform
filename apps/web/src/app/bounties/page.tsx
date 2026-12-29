"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Award, Calendar, CheckCircle2, Database, Loader2, Trophy, Users, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { KINORA_SPRING } from "@/lib/motion";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { CardSkeleton } from "@/components/Skeletons";
import { RibbonBanner3D } from "@/components/RibbonBanner3D";
import { Badge, Button, ErrorBanner } from "@/components/ui";
import { fireConfetti } from "@/lib/confetti";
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

interface RegistrationRow {
  id: string;
  bounty_id: string;
  team_name: string;
  leader_role: string;
}

export default function BountiesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, openAuth } = useAuth();
  const { toast } = useToast();
  const [bounties, setBounties] = useState<BountyRow[]>([]);
  const [registrations, setRegistrations] = useState<Record<string, RegistrationRow>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teamTarget, setTeamTarget] = useState<BountyRow | null>(null);
  const [teamName, setTeamName] = useState("");
  const [myRole, setMyRole] = useState("Full-Stack Builder");
  const [submitting, setSubmitting] = useState(false);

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

    if (err) {
      setLoading(false);
      setError(`Could not load bounties: ${err.message}`);
      return;
    }
    setBounties((data ?? []) as BountyRow[]);

    if (user) {
      const { data: regs } = await supabase
        .from("bounty_registrations")
        .select("id, bounty_id, team_name, leader_role")
        .eq("leader_id", user.id);
      const map: Record<string, RegistrationRow> = {};
      for (const r of (regs ?? []) as RegistrationRow[]) {
        map[r.bounty_id] = r;
      }
      setRegistrations(map);
    } else {
      setRegistrations({});
    }
    setLoading(false);
  }, [supabase, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const registerTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !teamTarget) return;
    if (!user) {
      setTeamTarget(null);
      openAuth("signin");
      return;
    }
    if (!teamName.trim()) return;
    setSubmitting(true);
    const { data, error: insErr } = await supabase
      .from("bounty_registrations")
      .insert({
        bounty_id: teamTarget.id,
        leader_id: user.id,
        team_name: teamName.trim(),
        leader_role: myRole.trim() || "Full-Stack Builder",
      })
      .select("id, bounty_id, team_name, leader_role")
      .single();
    setSubmitting(false);

    if (insErr) {
      toast(insErr.message, "error");
      return;
    }
    const row = data as RegistrationRow;
    setRegistrations((prev) => ({ ...prev, [row.bounty_id]: row }));
    toast(`Team "${row.team_name}" registered for "${teamTarget.title}"!`, "success");
    fireConfetti();
    setTeamName("");
    setTeamTarget(null);
  };

  const withdraw = async (b: BountyRow) => {
    if (!supabase || !user) return;
    const reg = registrations[b.id];
    if (!reg) return;
    const { error: delErr } = await supabase
      .from("bounty_registrations")
      .delete()
      .eq("id", reg.id)
      .eq("leader_id", user.id);
    if (delErr) {
      toast(delErr.message, "error");
      return;
    }
    setRegistrations((prev) => {
      const next = { ...prev };
      delete next[b.id];
      return next;
    });
    toast(`Withdrew team "${reg.team_name}" from "${b.title}".`, "success");
  };

  const totalPool = bounties.reduce((sum, b) => sum + Number(b.prize_amount_inr), 0);

  return (
    <AppShell
      eyebrow="Sponsored Bounties & Hackathons"
      title="Hack real startup problems. Split real rewards."
      subtitle="Companies fund escrow prize pools; KINORA matches balanced teams and persists your registrations live in Postgres."
      action={
        <div className="flex items-center gap-2">
          <Badge tone="success">
            <Database className="h-3 w-3" /> Live
          </Badge>
          <Badge tone="accent">
            <Trophy className="h-3 w-3" /> {loading ? "Loading pools…" : `₹${totalPool.toLocaleString("en-IN")} Pools`}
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
            const reg = registrations[b.id];
            const due = b.deadline
              ? new Date(b.deadline).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
              : "Open";
            return (
              <article
                key={b.id}
                className="surface-card depth-card-3d relative rounded-2xl p-5 pt-10 flex flex-col justify-between gap-4"
              >
                <RibbonBanner3D
                  label={reg ? "Registered" : "Live Pool"}
                  tone={reg ? "emerald" : "accent"}
                />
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
                  {reg && (
                    <p
                      className="mt-2 rounded-xl border px-3 py-1.5 text-[11px]"
                      style={{
                        borderColor: "rgba(16, 185, 129, 0.3)",
                        backgroundColor: "rgba(16, 185, 129, 0.08)",
                        color: "#10b981",
                      }}
                    >
                      Team <strong>{reg.team_name}</strong> · Role: {reg.leader_role}
                    </p>
                  )}
                </div>

                {reg ? (
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" className="flex-1" disabled>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Registered (Saved)
                    </Button>
                    <Button variant="ghost" onClick={() => withdraw(b)}>
                      Withdraw
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => {
                      if (!user) {
                        openAuth("signin");
                        return;
                      }
                      setTeamTarget(b);
                    }}
                  >
                    Form team &amp; enter
                  </Button>
                )}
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
              onSubmit={registerTeam}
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
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setTeamTarget(null)}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                required
                minLength={2}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Team name (e.g. Circuit Breakers)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <input
                required
                value={myRole}
                onChange={(e) => setMyRole(e.target.value)}
                placeholder="Your role (e.g. Hardware, UI/UX, Backend)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Register team
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
