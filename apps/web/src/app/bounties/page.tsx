"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Award, Calendar, CheckCircle2, Database, Trophy } from "lucide-react";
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
                    setRegistered((p) => (p.includes(b.id) ? p : [...p, b.id]));
                    toast(`Registered team interest for "${b.title}"!`, "success");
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
    </AppShell>
  );
}
