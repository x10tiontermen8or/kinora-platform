"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { Badge, Button, EmptyState, ErrorBanner } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

interface ReportRow {
  id: string;
  target_type: string;
  reason: string;
  status: string;
  created_at: string;
}

interface DisputeRow {
  id: string;
  exchange_id: string;
  reason: string;
  status: string;
  created_at: string;
}

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, openAuth } = useAuth();
  const isAdmin = profile?.is_admin === true;
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!supabase || !user || !isAdmin) return;
    setLoading(true);
    setError(null);
    const [repRes, disRes] = await Promise.all([
      supabase.from("reports").select("id, target_type, reason, status, created_at").order("created_at", { ascending: false }).limit(20),
      supabase.from("disputes").select("id, exchange_id, reason, status, created_at").order("created_at", { ascending: false }).limit(20),
    ]);
    setLoading(false);
    if (repRes.error) {
      setError(`Reports query failed: ${repRes.error.message}`);
      return;
    }
    if (disRes.error) {
      setError(`Disputes query failed: ${disRes.error.message}`);
      return;
    }
    setReports((repRes.data ?? []) as ReportRow[]);
    setDisputes((disRes.data ?? []) as DisputeRow[]);
  }, [supabase, user, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppShell
      eyebrow="Moderation & Ops"
      title="Admin Console"
      subtitle="RLS-protected view for reviewing abuse reports, escrow disputes, and platform health."
      action={
        <Badge tone="accent">
          <ShieldCheck className="h-3 w-3" /> RLS Enforced
        </Badge>
      }
    >
      {!user ? (
        <EmptyState
          icon={<ShieldAlert className="h-5 w-5" />}
          title="Admin authentication required"
          description="Sign in with an authorized admin account (is_admin = true) to inspect moderation queues and disputes."
          action={<Button onClick={() => openAuth("signin")}>Sign in</Button>}
        />
      ) : !isAdmin ? (
        <EmptyState
          icon={<ShieldAlert className="h-5 w-5" />}
          title="Restricted to KINORA team"
          description="This console is only accessible to authorized administrators and moderation staff."
        />
      ) : (
        <div className="space-y-6">
          {error && <ErrorBanner message={error} onRetry={load} />}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="surface-card rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  Abuse Reports
                </h2>
                <Badge>{loading ? "..." : reports.length}</Badge>
              </div>
              {reports.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  No reports in queue.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {reports.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl border p-3 text-xs"
                      style={{
                        backgroundColor: "var(--bg-surface-elevated)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          {r.target_type}
                        </span>
                        <Badge tone={r.status === "OPEN" ? "warning" : "success"}>{r.status}</Badge>
                      </div>
                      <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
                        {r.reason}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="surface-card rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  Escrow Disputes
                </h2>
                <Badge>{loading ? "..." : disputes.length}</Badge>
              </div>
              {disputes.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  Zero active disputes.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {disputes.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-xl border p-3 text-xs"
                      style={{
                        backgroundColor: "var(--bg-surface-elevated)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                          {d.exchange_id.slice(0, 8)}
                        </span>
                        <Badge tone={d.status === "OPEN" ? "warning" : "success"}>{d.status}</Badge>
                      </div>
                      <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
                        {d.reason}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}
