"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Briefcase, CheckCircle2, FileText, MapPin, Plus, ShieldCheck, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/components/I18nProvider";
import { EASE_LUXURY } from "@/components/MotionPrimitives";
import { useToast } from "@/components/ToastProvider";

interface Opportunity {
  id: string;
  title: string;
  org: string;
  kind: "FREELANCE" | "COBUILD" | "MENTORSHIP";
  budget: string;
  budgetInr: number;
  location: string;
  minSwaps: number;
  skills: string[];
  summary: string;
}

const OPPORTUNITIES: Opportunity[] = [
  {
    id: "op-1",
    title: "ESP32 Prototype Enclosure & Firmware Sprint",
    org: "Kinetix Labs · Seed Startup",
    kind: "FREELANCE",
    budget: "₹18,000 fixed",
    budgetInr: 18000,
    location: "Remote · India",
    minSwaps: 3,
    skills: ["Arduino & IoT", "3D CAD & Printing"],
    summary: "Two-week sprint to build and calibrate 3 air-quality demo kits ahead of investor day.",
  },
  {
    id: "op-2",
    title: "Design System Partner for EdTech App",
    org: "Founders Cohort · Bengaluru",
    kind: "COBUILD",
    budget: "Paid + equity option",
    budgetInr: 25000,
    location: "Hybrid · Bengaluru",
    minSwaps: 5,
    skills: ["UI/UX Design", "Motion Design", "Frontend Dev"],
    summary: "Work directly with 2 engineers to craft a clean dark component system from scratch.",
  },
  {
    id: "op-3",
    title: "Weekend Supabase & API Architecture Review",
    org: "Maker Guild · Mumbai",
    kind: "MENTORSHIP",
    budget: "₹6,500 / session",
    budgetInr: 6500,
    location: "Remote",
    minSwaps: 2,
    skills: ["Backend APIs", "Product Strategy"],
    summary: "Audit RLS policies, indexing, and auth flows for 4 early-stage student projects.",
  },
  {
    id: "op-4",
    title: "Launch Reel & Positioning Sprint",
    org: "Orbit Tools",
    kind: "FREELANCE",
    budget: "₹12,000 fixed",
    budgetInr: 12000,
    location: "Remote · India",
    minSwaps: 1,
    skills: ["Video Editing", "Copywriting", "Growth Marketing"],
    summary: "Turn a working beta demo into a crisp 45-second launch clip and landing narrative.",
  },
];

const FILTERS = ["ALL", "FREELANCE", "COBUILD", "MENTORSHIP"] as const;
type Filter = (typeof FILTERS)[number];

export default function OpportunitiesPage() {
  const { toast } = useToast();
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [applied, setApplied] = useState<string[]>([]);
  const [pitch, setPitch] = useState("");
  const [invoicePreview, setInvoicePreview] = useState<{
    title: string;
    invoiceNumber: string;
    milestoneAmountInr: number;
    platformFeeInr: number;
    gstInr: number;
    totalPayableInr: number;
    note: string;
  } | null>(null);

  const previewEscrowInvoice = async (op: Opportunity) => {
    try {
      const res = await fetch("/api/v1/payments/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: op.id, amountInr: op.budgetInr, title: op.title }),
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

  const [opportunities, setOpportunities] = useState<Opportunity[]>(OPPORTUNITIES);
  const [postOpen, setPostOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newOrg, setNewOrg] = useState("");
  const [newKind, setNewKind] = useState<Opportunity["kind"]>("FREELANCE");
  const [newBudget, setNewBudget] = useState("10000");
  const [newLocation, setNewLocation] = useState("Remote · India");
  const [newSkills, setNewSkills] = useState("Frontend Dev, UI/UX Design");
  const [newSummary, setNewSummary] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kinora-custom-opps");
      if (saved) {
        const parsed = JSON.parse(saved) as Opportunity[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setOpportunities([...parsed, ...OPPORTUNITIES]);
        }
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const visible = opportunities.filter((o) => filter === "ALL" || o.kind === filter);

  const createService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const amt = Math.max(500, Number(newBudget) || 5000);
    const created: Opportunity = {
      id: `op-custom-${Date.now()}`,
      title: newTitle.trim(),
      org: newOrg.trim() || "Independent Builder",
      kind: newKind,
      budget: `₹${amt.toLocaleString("en-IN")}`,
      budgetInr: amt,
      location: newLocation.trim() || "Remote",
      minSwaps: 1,
      skills: newSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      summary: newSummary.trim() || "Direct collaboration or paid service offered on KINORA.",
    };
    setOpportunities((prev) => [created, ...prev]);
    try {
      const existing = JSON.parse(localStorage.getItem("kinora-custom-opps") || "[]") as Opportunity[];
      localStorage.setItem("kinora-custom-opps", JSON.stringify([created, ...existing]));
    } catch {
      // Ignore storage error
    }
    setNewTitle("");
    setNewOrg("");
    setNewSummary("");
    setPostOpen(false);
    toast("Your service/gig is now live on the board!", "success");
  };

  const submitApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setApplied((prev) => [...prev, selected.id]);
    setSelected(null);
    setPitch("");
  };

  return (
    <AppShell
      eyebrow={t("opp.eyebrow")}
      title={t("opp.title")}
      subtitle={t("opp.subtitle")}
      action={
        <button
          type="button"
          onClick={() => setPostOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          <Plus className="h-3.5 w-3.5" /> Offer Service / Post Gig
        </button>
      }
    >
      <div className="mb-8 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="opp-filter-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-sky-400/35 bg-sky-500/20"
                />
              )}
              <span className="relative z-10 capitalize">{f.toLowerCase()}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visible.map((op, i) => {
          const isApplied = applied.includes(op.id);
          return (
            <motion.div
              key={op.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.05, ease: EASE_LUXURY }}
              className="opportunity-card p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-300">
                    <Briefcase className="h-3 w-3" /> {op.kind}
                  </span>
                  <span className="text-xs font-semibold text-emerald-300 tabular-nums">
                    {op.budget}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-white">{op.title}</h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                  {op.org} · <MapPin className="h-3 w-3" /> {op.location}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{op.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {op.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-white/[0.06] pt-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-violet-300" />
                      Eligibility: {Math.min(11, op.minSwaps)}/{op.minSwaps} verified swaps
                    </span>
                    <span className="text-emerald-300 font-medium">Unlocked</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-full rounded-full bg-emerald-400" />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => previewEscrowInvoice(op)}
                    className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{
                      borderColor: "var(--border-default)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <FileText className="h-3.5 w-3.5" /> GST Preview
                  </button>

                  <button
                    disabled={isApplied}
                    onClick={() => setSelected(op)}
                    className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:cursor-default"
                    style={{
                      backgroundColor: isApplied ? "rgba(16, 185, 129, 0.12)" : "var(--btn-primary-bg)",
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

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={submitApply}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="glass-panel w-full max-w-md rounded-3xl p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-sky-300">
                    Apply with Proof Portfolio
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-white">{selected.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-400">
                Your public proof portfolio (<span className="text-violet-300">/u/gaurav</span>) will
                be attached automatically.
              </p>
              <textarea
                rows={3}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Share a quick note on your approach and availability..."
                className="mt-3 w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400/50 resize-none"
              />
              <button
                type="submit"
                className="btn-sheen mt-4 w-full rounded-full bg-white py-2.5 text-sm font-semibold text-[#05070D] hover:bg-violet-100 cursor-pointer"
              >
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
                    Teach for money, offer freelance sprints, or recruit builders.
                  </p>
                </div>
                <button type="button" onClick={() => setPostOpen(false)} className="p-1.5 rounded-lg cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                required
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
                  onChange={(e) => setNewKind(e.target.value as Opportunity["kind"])}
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
                className="w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer hover:opacity-90"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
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
                <button
                  type="button"
                  onClick={() => setInvoicePreview(null)}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div
                className="mt-4 space-y-2 rounded-xl border p-4 text-xs"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface-elevated)",
                }}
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
                <div
                  className="flex justify-between border-t pt-2 font-semibold"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                >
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
                  style={{
                    backgroundColor: "var(--btn-primary-bg)",
                    color: "var(--btn-primary-text)",
                  }}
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
