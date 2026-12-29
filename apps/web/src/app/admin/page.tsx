"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileClock,
  Flag,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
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

interface WorkspaceReqRow {
  id: string;
  requested_name: string | null;
  kind: string;
  request_type: string;
  status: string;
  created_at: string;
}

interface DisputedMilestoneRow {
  id: string;
  title: string;
  amount_minor: number;
  status: string;
  notes: string | null;
  paid_projects: { title: string } | null;
}

interface AuditLogRow {
  id: string;
  action: string;
  entity_type: string;
  created_at: string;
}

interface FeatureFlagRow {
  key: string;
  enabled: boolean;
  rollout_pct: number;
  description: string;
}

interface ReconciliationRow {
  id: string;
  wallets_checked: number;
  mismatches_found: number;
  negative_balances: number;
  unbalanced_groups: number;
  status: string;
  run_at: string;
}

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, openAuth } = useAuth();
  const { toast } = useToast();
  const isAdmin = profile?.is_admin === true;

  const [reports, setReports] = useState<ReportRow[]>([]);
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [fraudFlags, setFraudFlags] = useState<FraudFlagRow[]>([]);
  const [wsReqs, setWsReqs] = useState<WorkspaceReqRow[]>([]);
  const [disputedMilestones, setDisputedMilestones] = useState<DisputedMilestoneRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [flags, setFlags] = useState<FeatureFlagRow[]>([]);
  const [reconRuns, setReconRuns] = useState<ReconciliationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase || !user || !isAdmin) return;
    setLoading(true);
    setError(null);
    const [repRes, disRes, fraudRes, wsRes, msRes, logRes, flagRes, recRes] = await Promise.all([
      supabase.from("reports").select("id, target_type, reason, status, created_at").order("created_at", { ascending: false }).limit(20),
      supabase.from("disputes").select("id, exchange_id, reason, status, created_at").order("created_at", { ascending: false }).limit(20),
      supabase.from("fraud_flags").select("id, flag_type, severity, details, status, created_at").order("created_at", { ascending: false }).limit(20),
      supabase.from("workspace_requests").select("id, requested_name, kind, request_type, status, created_at").order("created_at", { ascending: false }).limit(20),
      supabase.from("paid_milestones").select("id, title, amount_minor, status, notes, paid_projects(title)").eq("status", "DISPUTED").limit(20),
      supabase.from("audit_logs").select("id, action, entity_type, created_at").order("created_at", { ascending: false }).limit(20),
      supabase.from("feature_flags").select("key, enabled, rollout_pct, description").order("key"),
      supabase.from("reconciliation_runs").select("id, wallets_checked, mismatches_found, negative_balances, unbalanced_groups, status, run_at").order("run_at", { ascending: false }).limit(5),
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
    setFraudFlags((fraudRes.data ?? []) as FraudFlagRow[]);
    setWsReqs((wsRes.data ?? []) as WorkspaceReqRow[]);
    setDisputedMilestones((msRes.data ?? []) as unknown as DisputedMilestoneRow[]);
    setAuditLogs((logRes.data ?? []) as AuditLogRow[]);
    setFlags((flagRes.data ?? []) as FeatureFlagRow[]);
    setReconRuns((recRes.data ?? []) as ReconciliationRow[]);
  }, [supabase, user, isAdmin]);

  useEffect(() => {
    void load();
  }, [load]);

  const decideWorkspace = async (id: string, decision: "APPROVED" | "REJECTED") => {
    if (!supabase) return;
    setBusyId(id);
    const { error: err } = await supabase.rpc("admin_decide_workspace_request", {
      p_request_id: id,
      p_decision: decision,
    });
    setBusyId(null);
    if (err) return toast(err.message, "error");
    toast(`Workspace request ${decision.toLowerCase()}!`, "success");
    await load();
  };

  const resolveFraud = async (id: string, status: "REVIEWED" | "DISMISSED" | "ACTIONED") => {
    if (!supabase) return;
    setBusyId(id);
    const { error: err } = await supabase.rpc("admin_resolve_fraud_flag", {
      p_flag_id: id,
      p_status: status,
    });
    setBusyId(null);
    if (err) return toast(err.message, "error");
    toast(`Fraud flag marked ${status.toLowerCase()}.`, "success");
    await load();
  };

  const resolveMilestone = async (id: string, resolution: "RELEASE" | "REFUND") => {
    if (!supabase) return;
    setBusyId(id);
    const { error: err } = await supabase.rpc("admin_resolve_paid_milestone", {
      p_milestone_id: id,
      p_resolution: resolution,
      p_notes: `Admin resolved as ${resolution}`,
    });
    setBusyId(null);
    if (err) return toast(err.message, "error");
    toast(`Disputed milestone resolved (${resolution}).`, "success");
    await load();
  };

  const toggleFlag = async (flag: FeatureFlagRow) => {
    if (!supabase) return;
    setBusyId(flag.key);
    const { error: err } = await supabase.rpc("admin_set_feature_flag", {
      p_key: flag.key,
      p_enabled: !flag.enabled,
      p_rollout_pct: flag.rollout_pct,
    });
    setBusyId(null);
    if (err) return toast(err.message, "error");
    toast(`Flag "${flag.key}" ${!flag.enabled ? "enabled" : "disabled"}.`, "success");
    await load();
  };

  const runJobDispatch = async () => {
    setBusyId("dispatch");
    try {
      const res = await fetch("/api/v1/cron/dispatch", { method: "POST" });
      const json = (await res.json().catch(() => ({}))) as { processed?: number; emailMode?: string; error?: string };
      if (!res.ok) {
        toast(json.error ?? "Could not dispatch job queue.", "error");
        return;
      }
      toast(`Dispatched ${json.processed ?? 0} job(s) (${json.emailMode ?? "DRY_RUN_LOGGED"}).`, "success");
    } finally {
      setBusyId(null);
    }
  };

  const runIntegrityChecks = async () => {
    if (!supabase) return;
    setBusyId("integrity");
    const [rec, sybil] = await Promise.all([
      supabase.rpc("reconcile_credit_ledger"),
      supabase.rpc("run_anti_sybil_scan"),
    ]);
    setBusyId(null);
    if (rec.error) return toast(rec.error.message, "error");
    const status = (rec.data as { status?: string } | null)?.status ?? "OK";
    toast(
      `Reconciliation: ${status} · Anti-sybil scan complete (${sybil.error ? "warn" : "clean"}).`,
      status === "OK" ? "success" : "error",
    );
    await load();
  };

  const openReports = reports.filter((r) => r.status === "OPEN").length;
  const openDisputes = disputes.filter((d) => d.status === "OPEN").length + disputedMilestones.length;
  const openFraud = fraudFlags.filter((f) => f.status === "OPEN").length;
  const pendingWs = wsReqs.filter((w) => w.status === "PENDING").length;

  return (
    <AppShell
      eyebrow="Moderation & Anti-Sybil Ops"
      title="Admin Console"
      subtitle="RLS-protected operations console for workspace approvals, disputed escrows, abuse reports, Anti-Sybil flags, and audit logs."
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
          description="This console is only accessible to authorized administrators (set is_admin = true securely via SQL for your team account)."
        />
      ) : (
        <div className="space-y-6">
          {error && <ErrorBanner message={error} onRetry={load} />}

          {/* Ops KPI Strip */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Pending workspaces</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums" style={{ color: "var(--accent-text)" }}>
                {loading ? "…" : pendingWs}
              </p>
            </div>
          </div>

          {/* System Reliability: Ledger Reconciliation & Feature Flags (#2, #6, #7, #8) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="surface-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  <Flag className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  Feature Flags &amp; Kill Switches
                </h2>
                <Badge tone="accent">MFA (aal2) recommended</Badge>
              </div>
              <div className="space-y-2">
                {flags.map((f) => (
                  <div
                    key={f.key}
                    className="flex items-center justify-between gap-3 rounded-xl border p-3 text-xs"
                    style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-semibold" style={{ color: "var(--text-primary)" }}>
                        {f.key} <span className="font-normal" style={{ color: "var(--text-muted)" }}>({f.rollout_pct}%)</span>
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                        {f.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === f.key}
                      onClick={() => void toggleFlag(f)}
                      className="rounded-full px-3 py-1 text-[10px] font-semibold cursor-pointer shrink-0 disabled:opacity-50"
                      style={{
                        backgroundColor: f.enabled ? "rgba(16,185,129,0.16)" : "var(--bg-hover)",
                        color: f.enabled ? "#10b981" : "var(--text-secondary)",
                      }}
                    >
                      {f.enabled ? "ON" : "OFF"}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="surface-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  Ledger Reconciliation &amp; Integrity
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === "dispatch"}
                    onClick={() => void runJobDispatch()}
                    className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold cursor-pointer disabled:opacity-50 hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                  >
                    <RefreshCw className={`h-3 w-3 ${busyId === "dispatch" ? "animate-spin" : ""}`} />
                    Dispatch Digest Queue
                  </button>
                  <button
                    type="button"
                    disabled={busyId === "integrity"}
                    onClick={() => void runIntegrityChecks()}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                    style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                  >
                    <RefreshCw className={`h-3 w-3 ${busyId === "integrity" ? "animate-spin" : ""}`} />
                    Run Invariant + Sybil Scan
                  </button>
                </div>
              </div>
              {reconRuns.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  No reconciliation runs recorded yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {reconRuns.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-xl border px-3 py-2 text-[11px]"
                      style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}
                    >
                      <span style={{ color: "var(--text-primary)" }}>
                        Checked {r.wallets_checked} wallets · {r.mismatches_found} drift · {r.negative_balances} neg
                      </span>
                      <Badge tone={r.status === "OK" ? "success" : "warning"}>{r.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Pending Workspace Requests */}
          <section className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                <Building2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
                Workspace Requests
              </h2>
              <Badge>{wsReqs.length}</Badge>
            </div>
            {wsReqs.length === 0 ? (
              <p className="py-4 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                No workspace requests waiting.
              </p>
            ) : (
              <div className="space-y-2.5">
                {wsReqs.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs"
                    style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <div>
                      <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                        {w.requested_name ?? "Workspace"} <span className="font-normal" style={{ color: "var(--text-muted)" }}>({w.kind} · {w.request_type})</span>
                      </p>
                      <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                        Status: {w.status}
                      </p>
                    </div>
                    {w.status === "PENDING" ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === w.id}
                          onClick={() => void decideWorkspace(w.id, "APPROVED")}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
                        >
                          {busyId === w.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === w.id}
                          onClick={() => void decideWorkspace(w.id, "REJECTED")}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 px-3 py-1 text-[11px] font-medium text-rose-500 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="h-3 w-3" /> Reject
                        </button>
                      </div>
                    ) : (
                      <Badge tone={w.status === "APPROVED" ? "success" : "warning"}>{w.status}</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Disputed Paid Milestones */}
          <section className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Disputed Paid Escrow Milestones
              </h2>
              <Badge tone="warning">{disputedMilestones.length}</Badge>
            </div>
            {disputedMilestones.length === 0 ? (
              <p className="py-4 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                Zero disputed paid milestones.
              </p>
            ) : (
              <div className="space-y-2.5">
                {disputedMilestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs"
                    style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}
                  >
                    <div>
                      <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                        {m.title} · ₹{(Number(m.amount_minor) / 100).toLocaleString("en-IN")}
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                        {m.paid_projects?.title ?? "Project"} {m.notes ? `— ${m.notes}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => void resolveMilestone(m.id, "RELEASE")}
                        className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
                      >
                        Release to Builder
                      </button>
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => void resolveMilestone(m.id, "REFUND")}
                        className="rounded-full border border-rose-500/35 px-3 py-1 text-[11px] font-medium text-rose-500 cursor-pointer disabled:opacity-50"
                      >
                        Refund Client
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="surface-card rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  Abuse Reports
                </h2>
                <Badge>{reports.length}</Badge>
              </div>
              {reports.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  No reports in queue.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {reports.map((r) => (
                    <div key={r.id} className="rounded-xl border p-3 text-xs" style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{r.target_type}</span>
                        <Badge tone={r.status === "OPEN" ? "warning" : "success"}>{r.status}</Badge>
                      </div>
                      <p className="mt-1" style={{ color: "var(--text-secondary)" }}>{r.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="surface-card rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  Exchange Disputes
                </h2>
                <Badge>{disputes.length}</Badge>
              </div>
              {disputes.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  Zero active disputes.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {disputes.map((d) => (
                    <div key={d.id} className="rounded-xl border p-3 text-xs" style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>{d.exchange_id.slice(0, 8)}</span>
                        <Badge tone={d.status === "OPEN" ? "warning" : "success"}>{d.status}</Badge>
                      </div>
                      <p className="mt-1" style={{ color: "var(--text-secondary)" }}>{d.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Anti-Sybil Fraud Engine */}
            <section className="surface-card rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  <AlertTriangle className="h-4 w-4 text-rose-500" />
                  Anti-Sybil Fraud Flags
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
                    <div key={f.id} className="rounded-xl border p-3.5 text-xs space-y-2" style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                          {f.flag_type.replace(/_/g, " ")}
                        </span>
                        <Badge tone={f.severity === "HIGH" ? "warning" : "accent"}>{f.status}</Badge>
                      </div>
                      <p style={{ color: "var(--text-secondary)" }}>{f.details}</p>
                      {f.status === "OPEN" && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {(["REVIEWED", "ACTIONED", "DISMISSED"] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={busyId === f.id}
                              onClick={() => void resolveFraud(f.id, st)}
                              className="rounded-full border px-2.5 py-0.5 text-[10px] font-medium cursor-pointer"
                              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                            >
                              Mark {st.toLowerCase()}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Audit Logs */}
            <section className="surface-card rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  <FileClock className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  Audit Log
                </h2>
                <Badge>{auditLogs.length}</Badge>
              </div>
              {auditLogs.length === 0 ? (
                <p className="py-5 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  No admin actions recorded yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {auditLogs.map((l) => (
                    <div key={l.id} className="flex items-center justify-between rounded-xl border px-3 py-2 text-[11px]" style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}>
                      <span className="font-mono" style={{ color: "var(--text-primary)" }}>{l.action}</span>
                      <span style={{ color: "var(--text-muted)" }}>
                        {new Date(l.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                      </span>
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
