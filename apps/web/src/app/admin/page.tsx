"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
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

interface FraudFlagRow {
  id: string;
  flag_type: string;
  severity: string;
  details: string;
  status: string;
  created_at: string;
}

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, openAuth } = useAuth();
  const isAdmin = profile?.is_admin === true;
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [fraudFlags, setFraudFlags] = useState<FraudFlagRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!supabase || !user || !isAdmin) return;
    setLoading(true);
    setError(null);
    const [repRes, disRes, fraudRes] = await Promise.all([
      supabase
        .from("reports")
        .select("id, target_type, reason, status, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("disputes")
        .select("id, exchange_id, reason, status, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("fraud_flags")
        .select("id, flag_type, severity, details, status, created_at")
        .order("created_at", { ascending: false })
        .limit(20),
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
    if (!fraudRes.error && fraudRes.data) {
      setFraudFlags(fraudRes.data as FraudFlagRow[]);
    }
  }, [supabase, user, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const openReports = reports.filter((r) => r.status === "OPEN").length;
  const openDisputes = disputes.filter((d) => d.status === "OPEN").length;
  const openFraud = fraudFlags.filter((f) => f.status === "OPEN").length;

  return (
    <AppShell
      eyebrow="Moderation & Anti-Sybil Ops"
      title="Admin Console"
      subtitle="RLS-protected operations console for abuse reports, escrow disputes, and circular credit-farming detection."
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
          description="Sign in with an authorized admin account (is_admin = true) to inspect moderation queues, disputes, and Anti-Sybil alerts."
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

          {/* Ops KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Open reports</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                {loading ? "…" : openReports}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Frozen disputes</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-amber-500">
                {loading ? "…" : openDisputes}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Anti-Sybil alerts</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-rose-500">
                {loading ? "…" : openFraud}
              </p>
            </div>
          </div>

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

          {/* Anti-Sybil Fraud Engine */}
          <section className="surface-card rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                <AlertTriangle className="h-4 w-4 text-rose-500" />
                Anti-Sybil &amp; Fraud Ring Detection
              </h2>
              <Badge tone="accent">
                <Activity className="h-3 w-3" /> Monitoring
              </Badge>
            </div>
            {fraudFlags.length === 0 ? (
              <p className="py-5 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                No circular farming, rapid reversal, or repeat-pair spikes detected.
              </p>
            ) : (
              <div className="space-y-2.5">
                {fraudFlags.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl border p-3.5 text-xs"
                    style={{
                      backgroundColor: "var(--bg-surface-elevated)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                        {f.flag_type.replace(/_/g, " ")}
                      </span>
                      <Badge tone={f.severity === "HIGH" ? "warning" : "accent"}>{f.severity}</Badge>
                    </div>
                    <p className="mt-1" style={{ color: "var(--text-secondary)" }}>
                      {f.details}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
