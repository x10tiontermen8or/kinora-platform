"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Briefcase, CheckCircle2, Database, FileText, Loader2, MapPin, Plus, ShieldCheck, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { EscrowSplitVisualizer } from "@/components/EscrowSplitVisualizer";
import { EscrowCalculatorCard } from "@/components/EscrowCalculatorCard";
import { useI18n } from "@/components/I18nProvider";
import { EASE_LUXURY } from "@/components/MotionPrimitives";
import { OpportunityApplicantsPanel } from "@/components/OpportunityApplicantsPanel";
import { PaidEscrowPanel } from "@/components/PaidEscrowPanel";
import { RibbonBanner3D } from "@/components/RibbonBanner3D";
import { CardSkeleton } from "@/components/Skeletons";
import { SmartFilterBar } from "@/components/SmartFilterBar";
import { useToast } from "@/components/ToastProvider";
import { Badge, ErrorBanner } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { useDraftState } from "@/lib/useDraftState";

interface OpportunityRow {
  id: string;
  owner_id: string | null;
  title: string;
  org: string;
  kind: "FREELANCE" | "COBUILD" | "MENTORSHIP";
  budget_inr: number;
  budget_label: string;
  location: string;
  min_swaps: number;
  skills: string[];
  summary: string;
}

const FILTERS = ["ALL", "FREELANCE", "COBUILD", "MENTORSHIP"] as const;
type Filter = (typeof FILTERS)[number];

export default function OpportunitiesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, openAuth } = useAuth();
  const { toast } = useToast();
  const { t } = useI18n();
  const [section, setSection] = useState<"BOARD" | "ESCROW" | "INBOX">("BOARD");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [opportunities, setOpportunities] = useState<OpportunityRow[]>([]);
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<OpportunityRow | null>(null);
  const [pitch, setPitch] = useState("");
  const [applying, setApplying] = useState(false);

  const [invoicePreview, setInvoicePreview] = useState<{
    title: string;
    invoiceNumber: string;
    milestoneAmountInr: number;
    platformFeeInr: number;
    gstInr: number;
    totalPayableInr: number;
    note: string;
  } | null>(null);

  const [postOpen, setPostOpen] = useState(false);
  const [posting, setPosting] = useState(false);
  const draftState = useDraftState("kinora-gig-draft", {
    title: "",
    org: "",
    kind: "FREELANCE" as OpportunityRow["kind"],
    budget: "10000",
    location: "Remote · India",
    skills: "Frontend Dev, UI/UX Design",
    summary: "",
  });
  const newTitle = draftState.value.title;
  const newOrg = draftState.value.org;
  const newKind = draftState.value.kind;
  const newBudget = draftState.value.budget;
  const newLocation = draftState.value.location;
  const newSkills = draftState.value.skills;
  const newSummary = draftState.value.summary;
  const setNewTitle = (v: string) => draftState.setValue((p) => ({ ...p, title: v }));
  const setNewOrg = (v: string) => draftState.setValue((p) => ({ ...p, org: v }));
  const setNewKind = (v: OpportunityRow["kind"]) => draftState.setValue((p) => ({ ...p, kind: v }));
  const setNewBudget = (v: string) => draftState.setValue((p) => ({ ...p, budget: v }));
  const setNewLocation = (v: string) => draftState.setValue((p) => ({ ...p, location: v }));
  const setNewSkills = (v: string) => draftState.setValue((p) => ({ ...p, skills: v }));
  const setNewSummary = (v: string) => draftState.setValue((p) => ({ ...p, summary: v }));

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("opportunities")
      .select("id, owner_id, title, org, kind, budget_inr, budget_label, location, min_swaps, skills, summary")
      .order("created_at", { ascending: false });

    if (err) {
      setLoading(false);
      setError(`Could not load opportunities: ${err.message}`);
      return;
    }
    setOpportunities((data ?? []) as OpportunityRow[]);

    if (user) {
      const { data: apps } = await supabase
        .from("opportunity_applications")
        .select("opportunity_id")
        .eq("applicant_id", user.id);
      setApplied(new Set((apps ?? []).map((a) => a.opportunity_id as string)));
    } else {
      setApplied(new Set());
    }
    setLoading(false);
  }, [supabase, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const previewEscrowInvoice = async (op: OpportunityRow) => {
    try {
      const res = await fetch("/api/v1/payments/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: op.id, amountInr: Number(op.budget_inr), title: op.title }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate preview");
      setInvoicePreview({
        title: op.title,
        invoiceNumber: data.invoiceNumber,
        ...data.breakdown,
        note: data.note,
      });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not calculate escrow breakdown", "error");
    }
  };

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (!user) {
      setPostOpen(false);
      openAuth("signin");
      return;
    }
    if (!newTitle.trim()) return;
    const amt = Math.max(500, Math.floor(Number(newBudget) || 5000));
    setPosting(true);
    const { data, error: insErr } = await supabase
      .from("opportunities")
      .insert({
        owner_id: user.id,
        title: newTitle.trim(),
        org: newOrg.trim() || profile?.full_name || "Independent Builder",
        kind: newKind,
        budget_inr: amt,
        budget_label: `₹${amt.toLocaleString("en-IN")}`,
        location: newLocation.trim() || "Remote",
        min_swaps: 1,
        skills: newSkills.split(",").map((s) => s.trim()).filter(Boolean),
        summary: newSummary.trim() || "Direct collaboration or paid service offered on KINORA.",
        status: "OPEN",
      })
      .select("id, owner_id, title, org, kind, budget_inr, budget_label, location, min_swaps, skills, summary")
      .single();
    setPosting(false);

    if (insErr) {
      toast(insErr.message, "error");
      return;
    }

    setOpportunities((prev) => [data as OpportunityRow, ...prev]);
    draftState.clearDraft();
    setPostOpen(false);
    toast("Service/gig published live to Supabase!", "success");
  };

  const submitApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !selected) return;
    if (!user) {
      setSelected(null);
      openAuth("signin");
      return;
    }
    setApplying(true);
    const { error: appErr } = await supabase.from("opportunity_applications").insert({
      opportunity_id: selected.id,
      applicant_id: user.id,
      pitch: pitch.trim(),
      portfolio_path: profile?.username ? `/u/${profile.username}` : null,
    });
    setApplying(false);

    if (appErr) {
      toast(appErr.message, "error");
      return;
    }

    setApplied((prev) => {
      const next = new Set(prev);
      next.add(selected.id);
      return next;
    });
    setSelected(null);
    setPitch("");
    toast("Application saved with your Proof Portfolio attached!", "success");
  };

  const visible = opportunities.filter((o) => filter === "ALL" || o.kind === filter);

  return (
    <AppShell
      eyebrow={t("opp.eyebrow")}
      title={t("opp.title")}
      subtitle={t("opp.subtitle")}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success">
            <Database className="h-3 w-3" /> Live
          </Badge>
          <button
            type="button"
            onClick={() => (user ? setPostOpen(true) : openAuth("signin"))}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            <Plus className="h-3.5 w-3.5" /> Offer Service / Post Gig
          </button>
        </div>
      }
    >
      {/* Top switch: Open Board vs Paid Milestone Escrow */}
      <div
        className="mb-6 inline-flex rounded-full border p-1 gap-1"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
      >
        {(
          [
            { key: "BOARD", label: "Open Gigs & Services" },
            { key: "ESCROW", label: "Paid Milestone Escrow" },
            { key: "INBOX", label: "Owner Inbox" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSection(tab.key)}
            className="relative rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
            style={{ color: section === tab.key ? "var(--text-primary)" : "var(--text-secondary)" }}
          >
            {section === tab.key && (
              <motion.span
                layoutId="opp-section-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full border"
                style={{
                  backgroundColor: "var(--bg-surface-elevated)",
                  borderColor: "var(--border-default)",
                }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </div>

      {section === "ESCROW" ? (
        <PaidEscrowPanel />
      ) : section === "INBOX" ? (
        <OpportunityApplicantsPanel onConverted={() => setSection("ESCROW")} />
      ) : (
        <>
          {error && (
            <div className="mb-6">
              <ErrorBanner message={error} onRetry={load} />
            </div>
          )}

          <div className="mb-6">
            <SmartFilterBar
              options={FILTERS}
              active={filter}
              layoutId="opp-filter-pill"
              onSelect={setFilter}
              onReset={() => setFilter("ALL")}
            />
          </div>

          <EscrowCalculatorCard />

          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visible.map((op, i) => {
                const isApplied = applied.has(op.id);
                return (
                  <motion.div
                    key={op.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.05, ease: EASE_LUXURY }}
                    className="surface-card depth-card-3d relative rounded-2xl p-6 pt-10 flex flex-col justify-between"
                  >
                    <RibbonBanner3D
                      label={isApplied ? "Applied" : op.budget_inr >= 20000 ? "Escrow High" : "Verified"}
                      tone={isApplied ? "emerald" : op.budget_inr >= 20000 ? "violet" : "accent"}
                    />
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <Badge tone="accent">
                          <Briefcase className="h-3 w-3" /> {op.kind}
                        </Badge>
                        <span className="text-xs font-semibold text-emerald-500 tabular-nums">
                          {op.budget_label}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                        {op.title}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                        {op.org} · <MapPin className="h-3 w-3" /> {op.location}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {op.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(op.skills ?? []).map((s) => (
                          <Badge key={s}>{s}</Badge>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 border-t pt-4 space-y-3" style={{ borderColor: "var(--border-subtle)" }}>
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1" style={{ color: "var(--text-secondary)" }}>
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                            Eligibility: {op.min_swaps} verified swaps target
                          </span>
                          <span className="text-emerald-500 font-medium">Open</span>
                        </div>
                        <div className="h-1 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--ring-track)" }}>
                          <div className="h-full w-full rounded-full bg-emerald-500" />
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => previewEscrowInvoice(op)}
                          className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                          style={{ borderColor: "var(--border-default)", color: "var(--text-secondary)" }}
                        >
                          <FileText className="h-3.5 w-3.5" /> GST Preview
                        </button>

                        <button
                          type="button"
                          disabled={isApplied}
                          onClick={() => (user ? setSelected(op) : openAuth("signin"))}
                          className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:cursor-default"
                          style={{
                            backgroundColor: isApplied ? "rgba(16, 185, 129, 0.14)" : "var(--btn-primary-bg)",
                            color: isApplied ? "#10b981" : "var(--btn-primary-text)",
                          }}
                        >
                          {isApplied ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Applied
                            </>
                          ) : (
                            <>
                              Apply <ArrowUpRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Apply Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={submitApply}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="surface-card w-full max-w-md rounded-2xl p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-text)" }}>
                    Apply with Proof Portfolio
                  </p>
                  <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSelected(null)}
                  className="rounded-full p-1.5 cursor-pointer"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs" style={{ color: "var(--text-secondary)" }}>
                Your public proof portfolio (
                <span className="font-mono" style={{ color: "var(--accent-text)" }}>
                  /u/{profile?.username ?? "your-handle"}
                </span>
                ) will be attached automatically.
              </p>
              <textarea
                rows={3}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Share a quick note on your approach and availability..."
                className="mt-3 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] resize-none"
                style={{
                  borderColor: "var(--border-default)",
                  backgroundColor: "var(--bg-input)",
                  color: "var(--text-primary)",
                }}
              />
              <button
                type="submit"
                disabled={applying}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                {applying && <Loader2 className="h-4 w-4 animate-spin" />}
                Send application
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offer Service / Post Gig Modal */}
      <AnimatePresence>
        {postOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPostOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={createService}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="surface-card w-full max-w-md rounded-2xl p-6 space-y-3.5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    Offer a Service / Post a Gig
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    Saved live in Supabase for everyone to discover.
                  </p>
                </div>
                <button type="button" aria-label="Close" onClick={() => setPostOpen(false)} className="p-1.5 rounded-lg cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              {draftState.restored && (newTitle || newSummary) && (
                <div
                  className="flex items-center justify-between rounded-xl border px-3 py-1.5 text-[10px]"
                  style={{ borderColor: "var(--card-hover-border)", backgroundColor: "var(--card-hover-glow)", color: "var(--text-primary)" }}
                >
                  <span>Draft auto-saved locally</span>
                  <button
                    type="button"
                    onClick={() => draftState.clearDraft()}
                    className="font-semibold underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
              <input
                required
                minLength={3}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Service or gig title (e.g. 1-on-1 Arduino Coaching)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={newOrg}
                  onChange={(e) => setNewOrg(e.target.value)}
                  placeholder="Your name / team"
                  className="rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                />
                <input
                  type="number"
                  min={500}
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  placeholder="Rate (INR)"
                  className="rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={newKind}
                  onChange={(e) => setNewKind(e.target.value as OpportunityRow["kind"])}
                  className="rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                >
                  <option value="FREELANCE">Freelance</option>
                  <option value="MENTORSHIP">Mentorship</option>
                  <option value="COBUILD">Co-build</option>
                </select>
                <input
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Location"
                  className="rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                />
              </div>
              <input
                value={newSkills}
                onChange={(e) => setNewSkills(e.target.value)}
                placeholder="Skills (comma separated)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <textarea
                rows={2}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="What will people learn or get?"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none resize-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                disabled={posting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                {posting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Publish listing
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GST / Escrow Invoice Preview Modal */}
      <AnimatePresence>
        {invoicePreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInvoicePreview(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              className="surface-card w-full max-w-md rounded-2xl p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--accent-text)" }}>
                    Escrow &amp; GST Breakdown
                  </p>
                  <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    {invoicePreview.title}
                  </h3>
                  <p className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                    {invoicePreview.invoiceNumber}
                  </p>
                </div>
                <button type="button" aria-label="Close" onClick={() => setInvoicePreview(null)} className="p-1.5 rounded-lg cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4">
                <EscrowSplitVisualizer amountInr={invoicePreview.milestoneAmountInr} />
              </div>
              <div
                className="mt-4 space-y-2 rounded-xl border p-4 text-xs"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
              >
                <div className="flex justify-between">
                  <span style={{ color: "var(--text-secondary)" }}>Milestone amount</span>
                  <span className="tabular-nums font-medium" style={{ color: "var(--text-primary)" }}>
                    ₹{invoicePreview.milestoneAmountInr.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--text-secondary)" }}>Platform escrow fee (5%)</span>
                  <span className="tabular-nums" style={{ color: "var(--text-secondary)" }}>
                    ₹{invoicePreview.platformFeeInr.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--text-secondary)" }}>GST on platform fee (18%)</span>
                  <span className="tabular-nums" style={{ color: "var(--text-secondary)" }}>
                    ₹{invoicePreview.gstInr.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold" style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                  <span>Total payable (INR)</span>
                  <span className="tabular-nums">
                    ₹{invoicePreview.totalPayableInr.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {invoicePreview.note}
              </p>
              <div className="mt-4 flex items-center justify-end gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                >
                  <FileText className="h-3.5 w-3.5" /> Print / Save PDF Invoice
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
