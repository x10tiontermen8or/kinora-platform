"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PaidInvoiceRecord, PaidMilestoneRecord, PaidProjectRecord } from "@kinora/types";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { Badge, ErrorBanner } from "./ui";

interface MemberPick {
  id: string;
  username: string;
  full_name: string;
}

interface DraftMilestone {
  title: string;
  amountInr: string;
  dueDate: string;
}

const STATUS_STYLE: Record<string, { bg: string; color: string; border: string }> = {
  PENDING: { bg: "var(--bg-surface-elevated)", color: "var(--text-secondary)", border: "var(--border-default)" },
  FUNDED: { bg: "rgba(59, 130, 246, 0.12)", color: "#3b82f6", border: "rgba(59, 130, 246, 0.35)" },
  SUBMITTED: { bg: "rgba(255, 102, 0, 0.12)", color: "var(--accent-text)", border: "rgba(255, 102, 0, 0.35)" },
  APPROVED: { bg: "rgba(16, 185, 129, 0.12)", color: "#10b981", border: "rgba(16, 185, 129, 0.35)" },
  RELEASED: { bg: "rgba(16, 185, 129, 0.18)", color: "#10b981", border: "rgba(16, 185, 129, 0.45)" },
  DISPUTED: { bg: "rgba(244, 63, 94, 0.14)", color: "#f43f5e", border: "rgba(244, 63, 94, 0.4)" },
  DRAFT: { bg: "var(--bg-surface-elevated)", color: "var(--text-secondary)", border: "var(--border-default)" },
  IN_PROGRESS: { bg: "rgba(255, 102, 0, 0.12)", color: "var(--accent-text)", border: "rgba(255, 102, 0, 0.35)" },
};

const STEPS = ["PENDING", "FUNDED", "SUBMITTED", "APPROVED", "RELEASED"] as const;

export function PaidEscrowPanel() {
  const supabase = useMemo(() => createClient(), []);
  const { user, openAuth } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState<PaidProjectRecord[]>([]);
  const [members, setMembers] = useState<MemberPick[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [scope, setScope] = useState("");
  const [builderHandle, setBuilderHandle] = useState("");
  const [draftMilestones, setDraftMilestones] = useState<DraftMilestone[]>([
    { title: "Architecture & Kickoff", amountInr: "5000", dueDate: "" },
    { title: "Final Working Delivery", amountInr: "10000", dueDate: "" },
  ]);
  const [creating, setCreating] = useState(false);

  const [submitTarget, setSubmitTarget] = useState<PaidMilestoneRecord | null>(null);
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [deliverableNotes, setDeliverableNotes] = useState("");

  const [assignTarget, setAssignTarget] = useState<PaidProjectRecord | null>(null);
  const [assignHandle, setAssignHandle] = useState("");

  const [invoiceModal, setInvoiceModal] = useState<{ projectTitle: string; invoice: PaidInvoiceRecord } | null>(null);

  const load = useCallback(async () => {
    if (!supabase || !user) {
      setProjects([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    const [{ data: projData, error: projErr }, { data: profData }] = await Promise.all([
      supabase
        .from("paid_projects")
        .select(
          "id, client_id, builder_id, opportunity_id, title, scope, currency, total_amount_minor, platform_fee_bps, status, created_at, paid_milestones(id, project_id, title, amount_minor, status, deliverable_url, notes, due_date, submitted_at, released_at), paid_invoices(id, project_id, invoice_number, gst_rate_pct, subtotal_minor, tax_minor, total_minor, issued_at)",
        )
        .order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, username, full_name").limit(30),
    ]);
    setLoading(false);
    if (projErr) {
      setError(`Could not load escrow projects: ${projErr.message}`);
      return;
    }
    setProjects((projData ?? []) as unknown as PaidProjectRecord[]);
    setMembers((profData ?? []) as MemberPick[]);
  }, [supabase, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const memberName = (id: string | null) => {
    if (!id) return "Unassigned";
    const found = members.find((m) => m.id === id);
    return found ? `${found.full_name} (@${found.username})` : "Member";
  };

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (!user) {
      setCreateOpen(false);
      openAuth("signin");
      return;
    }
    const cleanMilestones = draftMilestones
      .map((m) => ({
        title: m.title.trim(),
        amountInr: Number(m.amountInr),
        dueDate: m.dueDate || undefined,
      }))
      .filter((m) => m.title.length >= 2 && Number.isFinite(m.amountInr) && m.amountInr >= 500);

    if (cleanMilestones.length === 0) {
      toast("Add at least one milestone (title + min ₹500).", "error");
      return;
    }

    setCreating(true);
    const { error: rpcErr } = await supabase.rpc("create_paid_project_with_milestones", {
      p_title: title.trim(),
      p_scope: scope.trim() || "Milestone-based collaboration on KINORA.",
      p_builder_username: builderHandle.trim() || null,
      p_opportunity_id: null,
      p_milestones: cleanMilestones,
      p_idempotency_key: `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    });
    setCreating(false);

    if (rpcErr) {
      toast(rpcErr.message, "error");
      return;
    }

    toast("Escrow project & milestones created!", "success");
    setTitle("");
    setScope("");
    setBuilderHandle("");
    setCreateOpen(false);
    await load();
  };

  const runAction = async (
    msId: string,
    action: "FUND" | "SUBMIT" | "APPROVE" | "RELEASE" | "DISPUTE",
    extra?: { url?: string; notes?: string },
  ) => {
    if (!supabase || !user) return;
    setBusyId(msId);
    const { data, error: rpcErr } = await supabase.rpc("advance_paid_milestone", {
      p_milestone_id: msId,
      p_action: action,
      p_deliverable_url: extra?.url ?? null,
      p_notes: extra?.notes ?? null,
    });
    setBusyId(null);

    if (rpcErr) {
      toast(rpcErr.message, "error");
      return;
    }

    const res = data as { invoiceNumber?: string; status?: string } | null;
    if (action === "FUND" && res?.invoiceNumber) {
      toast(`Milestone funded in sandbox escrow · Invoice ${res.invoiceNumber} issued!`, "success");
    } else {
      toast(`Milestone updated → ${res?.status ?? action}.`, "success");
    }
    setSubmitTarget(null);
    setDeliverableUrl("");
    setDeliverableNotes("");
    await load();
  };

  const assignBuilder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !assignTarget || !assignHandle.trim()) return;
    setBusyId(assignTarget.id);
    const { error: rpcErr } = await supabase.rpc("assign_paid_project_builder", {
      p_project_id: assignTarget.id,
      p_builder_username: assignHandle.trim(),
    });
    setBusyId(null);
    if (rpcErr) {
      toast(rpcErr.message, "error");
      return;
    }
    toast(`Builder @${assignHandle.replace(/^@/, "")} assigned!`, "success");
    setAssignTarget(null);
    setAssignHandle("");
    await load();
  };

  const otherMembers = members.filter((m) => m.id !== user?.id);

  return (
    <div className="space-y-5">
      <div className="surface-card rounded-2xl p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">
              <Lock className="h-3 w-3" /> Sandbox INR Escrow
            </Badge>
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Strictly separate from non-cash skill credits · 5% fee + 18% GST on fee
            </span>
          </div>
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Paid Milestone Escrow Projects
          </h2>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Every state change runs inside a row-locked Postgres RPC: PENDING → FUNDED (issues GST invoice) → SUBMITTED → APPROVED → RELEASED.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (user ? setCreateOpen(true) : openAuth("signin"))}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
          style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
        >
          <Plus className="h-3.5 w-3.5" /> New Escrow Project
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}

      {!user ? (
        <div className="surface-card rounded-2xl p-8 text-center space-y-2">
          <ShieldCheck className="mx-auto h-6 w-6" style={{ color: "var(--accent)" }} />
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            Sign in to create or manage paid milestone escrow projects.
          </p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Client &amp; builder rows are strictly isolated by Postgres RLS so only project participants can view deliverables and GST invoices.
          </p>
        </div>
      ) : loading ? (
        <div className="surface-card rounded-2xl p-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
          Loading escrow projects…
        </div>
      ) : projects.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            No escrow projects yet.
          </p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Create a draft milestone contract above — you can assign a real teammate (like a partner from your sessions) and walk through Fund → Submit → Approve → Release live.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((proj) => {
            const isClient = proj.client_id === user.id;
            const isBuilder = proj.builder_id === user.id;
            const pStyle = STATUS_STYLE[proj.status] ?? STATUS_STYLE.DRAFT;
            return (
              <div key={proj.id} className="surface-card rounded-2xl p-5 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                        style={{ backgroundColor: pStyle.bg, color: pStyle.color, borderColor: pStyle.border }}
                      >
                        {proj.status}
                      </span>
                      <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                        Your role: {isClient ? "Client" : isBuilder ? "Builder" : "Viewer"}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                      {proj.title}
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                      {proj.scope}
                    </p>
                    <p className="mt-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                      Client: {memberName(proj.client_id)} · Builder: {memberName(proj.builder_id)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-lg font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                      ₹{(Number(proj.total_amount_minor) / 100).toLocaleString("en-IN")}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      Total milestone value (INR)
                    </p>
                    {isClient && !proj.builder_id && (
                      <button
                        type="button"
                        onClick={() => {
                          setAssignTarget(proj);
                          setAssignHandle(otherMembers[0]?.username ? `@${otherMembers[0].username}` : "");
                        }}
                        className="mt-2 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                        style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                      >
                        <UserPlus className="h-3 w-3" /> Assign builder
                      </button>
                    )}
                  </div>
                </div>

                {/* Milestones */}
                <div className="space-y-2.5">
                  {(proj.paid_milestones ?? []).map((ms) => {
                    const mStyle = STATUS_STYLE[ms.status] ?? STATUS_STYLE.PENDING;
                    const stepIdx = STEPS.indexOf(ms.status as (typeof STEPS)[number]);
                    const busy = busyId === ms.id;
                    return (
                      <div
                        key={ms.id}
                        className="rounded-xl border p-4 space-y-3"
                        style={{
                          borderColor: "var(--border-subtle)",
                          backgroundColor: "var(--bg-surface-elevated)",
                        }}
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                                {ms.title}
                              </span>
                              <span
                                className="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                                style={{ backgroundColor: mStyle.bg, color: mStyle.color, borderColor: mStyle.border }}
                              >
                                {ms.status}
                              </span>
                            </div>
                            <p className="text-[11px] mt-0.5 tabular-nums" style={{ color: "var(--text-secondary)" }}>
                              ₹{(Number(ms.amount_minor) / 100).toLocaleString("en-IN")}
                              {ms.due_date ? ` · Due ${ms.due_date}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {isClient && ms.status === "PENDING" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => runAction(ms.id, "FUND")}
                                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                              >
                                {busy && <Loader2 className="h-3 w-3 animate-spin" />}
                                Fund Escrow (Sandbox)
                              </button>
                            )}
                            {isBuilder && ms.status === "FUNDED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setSubmitTarget(ms)}
                                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                              >
                                Submit Deliverable
                              </button>
                            )}
                            {isClient && ms.status === "SUBMITTED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => runAction(ms.id, "APPROVE")}
                                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                                style={{ backgroundColor: "#10b981", color: "#FFFFFF" }}
                              >
                                {busy && <Loader2 className="h-3 w-3 animate-spin" />}
                                Approve Work
                              </button>
                            )}
                            {isClient && ms.status === "APPROVED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => runAction(ms.id, "RELEASE")}
                                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                                style={{ backgroundColor: "#10b981", color: "#FFFFFF" }}
                              >
                                <CheckCircle2 className="h-3 w-3" /> Release Funds
                              </button>
                            )}
                            {["FUNDED", "SUBMITTED", "APPROVED"].includes(ms.status) && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => runAction(ms.id, "DISPUTE", { notes: "Flagged for review" })}
                                className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium text-rose-500 border-rose-500/35 hover:bg-rose-500/10 cursor-pointer disabled:opacity-50"
                              >
                                <AlertTriangle className="h-3 w-3" /> Dispute
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Progress strip */}
                        <div className="flex items-center gap-1">
                          {STEPS.map((st, idx) => (
                            <div
                              key={st}
                              className="h-1 flex-1 rounded-full"
                              style={{
                                backgroundColor:
                                  ms.status === "DISPUTED"
                                    ? "rgba(244, 63, 94, 0.45)"
                                    : stepIdx >= idx
                                      ? "var(--accent)"
                                      : "var(--ring-track)",
                              }}
                              title={st}
                            />
                          ))}
                        </div>

                        {ms.deliverable_url && (
                          <a
                            href={ms.deliverable_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                            style={{ color: "var(--accent-text)" }}
                          >
                            <ExternalLink className="h-3 w-3" /> {ms.deliverable_url}
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Persisted GST invoices */}
                {(proj.paid_invoices ?? []).length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                      Persisted GST invoices:
                    </span>
                    {proj.paid_invoices.map((inv) => (
                      <button
                        key={inv.id}
                        type="button"
                        onClick={() => setInvoiceModal({ projectTitle: proj.title, invoice: inv })}
                        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-mono cursor-pointer hover:bg-[var(--bg-hover)]"
                        style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                      >
                        <FileText className="h-3 w-3" /> {inv.invoice_number}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCreateOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              onSubmit={createProject}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={KINORA_SPRING}
              className="surface-card w-full max-w-lg rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    New Paid Escrow Project
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    INR milestones stored in Postgres · server computes total &amp; GST invoices.
                  </p>
                </div>
                <button type="button" aria-label="Close" onClick={() => setCreateOpen(false)} className="p-1.5 rounded-lg cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>

              <input
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Project title (e.g. Landing Page Build)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <textarea
                rows={2}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                placeholder="Scope & acceptance criteria"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none resize-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />

              <div className="space-y-1.5">
                <input
                  value={builderHandle}
                  onChange={(e) => setBuilderHandle(e.target.value)}
                  placeholder="Optional builder @username (assign now or later)"
                  className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                />
                {otherMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {otherMembers.slice(0, 4).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setBuilderHandle(`@${m.username}`)}
                        className="rounded-full border px-2 py-0.5 text-[10px] cursor-pointer"
                        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)", color: "var(--text-secondary)" }}
                      >
                        {m.full_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    Milestones (min ₹500 each)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftMilestones((p) => [...p, { title: "", amountInr: "5000", dueDate: "" }])
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
                    style={{ color: "var(--accent-text)" }}
                  >
                    <Plus className="h-3 w-3" /> Add milestone
                  </button>
                </div>
                {draftMilestones.map((m, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      required
                      value={m.title}
                      onChange={(e) =>
                        setDraftMilestones((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)),
                        )
                      }
                      placeholder={`Milestone ${idx + 1}`}
                      className="col-span-6 rounded-xl border px-3 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                    />
                    <input
                      required
                      type="number"
                      min={500}
                      value={m.amountInr}
                      onChange={(e) =>
                        setDraftMilestones((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, amountInr: e.target.value } : row)),
                        )
                      }
                      placeholder="INR"
                      className="col-span-4 rounded-xl border px-3 py-2 text-xs tabular-nums outline-none"
                      style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                    />
                    <button
                      type="button"
                      aria-label="Remove milestone"
                      disabled={draftMilestones.length <= 1}
                      onClick={() => setDraftMilestones((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-2 flex items-center justify-center p-2 rounded-xl cursor-pointer disabled:opacity-30"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Create Escrow Project
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Builder Deliverable Submission Modal */}
      <AnimatePresence>
        {submitTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSubmitTarget(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                void runAction(submitTarget.id, "SUBMIT", {
                  url: deliverableUrl.trim(),
                  notes: deliverableNotes.trim(),
                });
              }}
              className="surface-card w-full max-w-sm rounded-2xl p-6 space-y-3.5"
            >
              <div className="flex items-start justify-between">
                <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  Submit Deliverable
                </h3>
                <button type="button" onClick={() => setSubmitTarget(null)} className="p-1 cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                required
                type="url"
                value={deliverableUrl}
                onChange={(e) => setDeliverableUrl(e.target.value)}
                placeholder="https://github.com/... or Figma/Live URL"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <textarea
                rows={2}
                value={deliverableNotes}
                onChange={(e) => setDeliverableNotes(e.target.value)}
                placeholder="Notes for client review"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none resize-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                disabled={busyId === submitTarget.id}
                className="w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                Submit for approval
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Assign Builder Modal */}
      <AnimatePresence>
        {assignTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAssignTarget(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              onSubmit={assignBuilder}
              className="surface-card w-full max-w-sm rounded-2xl p-6 space-y-3.5"
            >
              <div className="flex items-start justify-between">
                <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  Assign Builder
                </h3>
                <button type="button" onClick={() => setAssignTarget(null)} className="p-1 cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                required
                value={assignHandle}
                onChange={(e) => setAssignHandle(e.target.value)}
                placeholder="@username"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                disabled={busyId === assignTarget.id}
                className="w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                Save Builder
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persisted GST Invoice Modal */}
      <AnimatePresence>
        {invoiceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInvoiceModal(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="surface-card w-full max-w-md rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--accent-text)" }}>
                    Persisted Escrow Invoice
                  </p>
                  <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    {invoiceModal.projectTitle}
                  </h3>
                  <p className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                    {invoiceModal.invoice.invoice_number}
                  </p>
                </div>
                <button type="button" onClick={() => setInvoiceModal(null)} className="p-1 cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div
                className="space-y-2 rounded-xl border p-4 text-xs"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
              >
                <div className="flex justify-between">
                  <span style={{ color: "var(--text-secondary)" }}>Milestone subtotal</span>
                  <span className="tabular-nums" style={{ color: "var(--text-primary)" }}>
                    ₹{(Number(invoiceModal.invoice.subtotal_minor) / 100).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--text-secondary)" }}>GST ({invoiceModal.invoice.gst_rate_pct}% on 5% fee)</span>
                  <span className="tabular-nums" style={{ color: "var(--text-primary)" }}>
                    ₹{(Number(invoiceModal.invoice.tax_minor) / 100).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold" style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                  <span>Total (INR)</span>
                  <span className="tabular-nums">
                    ₹{(Number(invoiceModal.invoice.total_minor) / 100).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              <div className="flex justify-end no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                >
                  <FileText className="h-3.5 w-3.5" /> Print / Save PDF
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
