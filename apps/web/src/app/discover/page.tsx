"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { findCircularMatches, rankMatches } from "@kinora/matching";
import { exchangeRequestSchema } from "@kinora/validation";
import type { ExchangeType, MatchRecommendation } from "@kinora/types";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useI18n } from "@/components/I18nProvider";
import { EASE_LUXURY, ScoreRing, SpotlightCard } from "@/components/MotionPrimitives";
import { SkillConstellation } from "@/components/SkillConstellation";
import { SkillGraphCanvas } from "@/components/SkillGraphCanvas";
import { CANDIDATE_PROFILES, CURRENT_USER } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";

const FILTERS = ["All", "Mutual Swaps", "Hardware", "Design", "Engineering", "Growth"] as const;
type FilterType = (typeof FILTERS)[number];

const CITY_HUBS = ["All hubs", "Mumbai", "Delhi", "Kochi", "Pune", "Kolkata", "Hyderabad"] as const;
const TIME_SLOTS = ["Tue · Evening", "Thu · Evening", "Sat · Afternoon", "Sun · Morning"] as const;

export default function DiscoverPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");
  const [hub, setHub] = useState<string>("All hubs");
  const [viewMode, setViewMode] = useState<"grid" | "graph">("grid");
  const [selected, setSelected] = useState<MatchRecommendation | null>(null);
  const [swapType, setSwapType] = useState<ExchangeType>("DIRECT");
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [cycleInvited, setCycleInvited] = useState(false);
  const [note, setNote] = useState("");
  const [credits, setCredits] = useState(30);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string[]>([]);

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get("q");
      if (q) setQuery(q);
    } catch {
      // Ignore query parse error
    }
  }, []);

  const matches = useMemo(() => rankMatches(CURRENT_USER, CANDIDATE_PROFILES), []);
  const circularMatches = useMemo(
    () => findCircularMatches(CURRENT_USER, CANDIDATE_PROFILES),
    [],
  );

  const filtered = useMemo(() => {
    return matches.filter((m) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        m.candidate.fullName.toLowerCase().includes(q) ||
        m.candidate.bio.toLowerCase().includes(q) ||
        m.candidate.skillsOffered.some((s) => s.skillName.toLowerCase().includes(q));

      if (!matchesQuery) return false;
      if (hub !== "All hubs" && !m.candidate.location.toLowerCase().includes(hub.toLowerCase())) {
        return false;
      }
      if (filter === "All") return true;
      if (filter === "Mutual Swaps") return m.isMutualDirect;
      return m.candidate.skillsOffered.some((s) => s.category === filter);
    });
  }, [matches, query, filter, hub]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const result = exchangeRequestSchema.safeParse({
      receiverId: selected.candidate.id,
      exchangeType: swapType,
      description: note,
      creditAmount: swapType === "CREDIT" ? credits : undefined,
    });
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "Check your proposal details.");
      return;
    }

    const isUuid = /^[0-9a-f-]{36}$/i.test(selected.candidate.id);
    if (isUuid && supabase && user) {
      const { error } = await supabase.from("exchange_requests").insert({
        sender_id: user.id,
        receiver_id: selected.candidate.id,
        exchange_type: swapType,
        description: note.trim(),
        proposed_credits: swapType === "CREDIT" ? credits : null,
      });
      if (error) {
        setFormError(error.message);
        return;
      }
    }

    setFormError(null);
    setSentTo((prev) => [...prev, selected.candidate.id]);
    setSelected(null);
    setNote("");
  };

  return (
    <AppShell
      eyebrow={t("disc.eyebrow")}
      title={t("disc.title")}
      subtitle={t("disc.subtitle")}
    >
      {/* Search + city hub + filter pills */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center w-full md:w-auto">
          <div className="relative w-full sm:w-60">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills or people..."
              className="w-full rounded-full border py-2.5 pl-10 pr-4 text-sm outline-none transition-colors"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <select
            value={hub}
            onChange={(e) => setHub(e.target.value)}
            aria-label="Filter by city or campus hub"
            className="rounded-full border px-4 py-2.5 text-xs font-medium outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
            }}
          >
            {CITY_HUBS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <div
            className="inline-flex rounded-full border p-0.5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {(["grid", "graph"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className="rounded-full px-3 py-1.5 text-[11px] font-medium capitalize cursor-pointer transition-colors"
                style={{
                  backgroundColor: viewMode === m ? "var(--bg-surface-elevated)" : "transparent",
                  color: viewMode === m ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                {m === "graph" ? "Constellation" : "Grid"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  color: active ? "#FFFFFF" : "var(--text-secondary)",
                }}
              >
                {active && (
                  <motion.span
                    layoutId="discover-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                )}
                <span className="relative z-10">{f}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Circular match spotlight */}
      {circularMatches.length > 0 && filter === "All" && !query && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_LUXURY }}
          className="mb-8 surface-card rounded-2xl p-5"
          style={{ borderColor: "var(--accent)" }}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: "var(--accent-glow)",
                  borderColor: "var(--accent)",
                  color: "var(--accent)",
                }}
              >
                <RefreshCw className="h-4.5 w-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: "var(--accent-text)" }}
                  >
                    Circular Match Detected
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-500">
                    {circularMatches[0].score}% fit
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                  {circularMatches[0].summary}
                </p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  48h acceptance TTL · Escrow locks only once all 3 accept (auto-fallback to 1:1 if declined).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex -space-x-2">
                {circularMatches[0].nodes.map((node) => (
                  <div
                    key={node.profile.id}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 bg-gradient-to-br ${node.profile.accentGradient} text-[11px] font-semibold text-white`}
                    style={{ borderColor: "var(--bg-surface)" }}
                    title={node.profile.fullName}
                  >
                    {node.profile.initials}
                  </div>
                ))}
              </div>
              <button
                disabled={cycleInvited}
                onClick={() => setCycleInvited(true)}
                className="rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap disabled:cursor-default"
                style={
                  cycleInvited
                    ? {
                        border: "1px solid rgba(16, 185, 129, 0.35)",
                        backgroundColor: "rgba(16, 185, 129, 0.12)",
                        color: "#10b981",
                      }
                    : {
                        backgroundColor: "var(--btn-primary-bg)",
                        color: "var(--btn-primary-text)",
                      }
                }
              >
                {cycleInvited ? "✓ Loop invited" : "Invite 3-way loop"}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Candidate Grid or Constellation */}
      {viewMode === "graph" ? (
        <div className="space-y-5">
          <SkillConstellation />
          <SkillGraphCanvas
            matches={filtered}
            onSelect={(match) => {
              setSelected(match);
              setSwapType(match.isMutualDirect ? "DIRECT" : "CREDIT");
              setFormError(null);
            }}
          />
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((match) => {
            const alreadySent = sentTo.includes(match.candidate.id);
            return (
              <motion.div
                layout
                key={match.matchId}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: EASE_LUXURY }}
              >
                <SpotlightCard className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${match.candidate.accentGradient} text-xs font-semibold text-white`}
                      >
                        {match.candidate.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                            {match.candidate.fullName}
                          </h3>
                          {match.candidate.verified && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          )}
                        </div>
                        <p className="flex items-center gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                          <MapPin className="h-3 w-3" /> {match.candidate.location} ·{" "}
                          {match.candidate.mode.toLowerCase()}
                        </p>
                      </div>
                    </div>
                    <ScoreRing score={match.matchScore} size={48} strokeWidth={3.5} />
                  </div>

                  <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {match.candidate.bio}
                  </p>

                  {/* Skills offered / needed */}
                  <div className="mt-4 space-y-2.5">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] mb-1.5" style={{ color: "var(--text-muted)" }}>
                        Offers
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {match.candidate.skillsOffered.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-full border px-2.5 py-0.5 text-[10px] font-medium"
                            style={{
                              borderColor: "var(--accent)",
                              backgroundColor: "var(--accent-glow)",
                              color: "var(--accent-text)",
                            }}
                          >
                            {s.skillName}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] mb-1.5" style={{ color: "var(--text-muted)" }}>
                        Wants to learn
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {match.candidate.skillsNeeded.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-full border px-2.5 py-0.5 text-[10px]"
                            style={{
                              borderColor: "var(--border-default)",
                              backgroundColor: "var(--bg-surface-elevated)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {s.skillName}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Reason + Mini compatibility bar */}
                  <div
                    className="mt-5 rounded-xl border p-3"
                    style={{
                      borderColor: "var(--border-subtle)",
                      backgroundColor: "var(--bg-surface-elevated)",
                    }}
                  >
                    <p className="flex items-start gap-1.5 text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
                      {match.reason}
                    </p>
                  </div>

                  <button
                    disabled={alreadySent}
                    onClick={() => {
                      setSelected(match);
                      setSwapType(match.isMutualDirect ? "DIRECT" : "CREDIT");
                      setFormError(null);
                    }}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer disabled:cursor-default"
                    style={
                      alreadySent
                        ? {
                            border: "1px solid rgba(16, 185, 129, 0.35)",
                            backgroundColor: "rgba(16, 185, 129, 0.12)",
                            color: "#10b981",
                          }
                        : {
                            backgroundColor: "var(--btn-primary-bg)",
                            color: "var(--btn-primary-text)",
                          }
                    }
                  >
                    {alreadySent ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Request sent
                      </>
                    ) : (
                      <>
                        Propose exchange <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      )}

      {/* Propose Exchange Drawer */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setSelected(null)}
          >
            <motion.form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.3, ease: EASE_LUXURY }}
              className="surface-card w-full max-w-md rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-text)" }}>
                    New Exchange Proposal
                  </p>
                  <h3 className="mt-1 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                    {selected.candidate.fullName}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSelected(null)}
                  className="rounded-full p-1.5 cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Breakdown bars */}
              <div
                className="mt-5 grid grid-cols-5 gap-2 rounded-2xl border p-3"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface-elevated)",
                }}
              >
                {[
                  { label: "Skills", value: selected.compatibility.complementary },
                  { label: "Goals", value: selected.compatibility.goals },
                  { label: "Time", value: selected.compatibility.availability },
                  { label: "Exp", value: selected.compatibility.experience },
                  { label: "Trust", value: selected.compatibility.trust },
                ].map((b) => (
                  <div key={b.label} className="text-center">
                    <div
                      className="mx-auto mb-1.5 h-10 w-1.5 rounded-full overflow-hidden flex items-end"
                      style={{ backgroundColor: "var(--ring-track)" }}
                    >
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${b.value}%` }}
                        transition={{ duration: 0.6, ease: EASE_LUXURY }}
                        className="w-full rounded-full"
                        style={{ backgroundColor: "var(--accent)" }}
                      />
                    </div>
                    <p className="text-[10px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{b.value}</p>
                    <p className="text-[9px]" style={{ color: "var(--text-muted)" }}>{b.label}</p>
                  </div>
                ))}
              </div>

              {/* Type switch */}
              <div
                className="mt-5 grid grid-cols-2 gap-2 rounded-full border p-1"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
              >
                {(["DIRECT", "CREDIT"] as const).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setSwapType(t)}
                    className="rounded-full py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: swapType === t ? "var(--accent)" : "transparent",
                      color: swapType === t ? "#FFFFFF" : "var(--text-secondary)",
                    }}
                  >
                    {t === "DIRECT" ? "Direct 1:1 Swap" : "Credit Exchange"}
                  </button>
                ))}
              </div>

              {swapType === "CREDIT" && (
                <div className="mt-4">
                  <label className="text-xs" style={{ color: "var(--text-secondary)" }}>Proposed credits</label>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    value={credits}
                    onChange={(e) => setCredits(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: "var(--border-default)",
                      backgroundColor: "var(--bg-input)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              )}

              <div className="mt-4">
                <label className="text-xs" style={{ color: "var(--text-secondary)" }}>Preferred session slot</label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setTimeSlot(slot)}
                      className="rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer"
                      style={
                        timeSlot === slot
                          ? { borderColor: "var(--accent)", backgroundColor: "var(--accent-glow)", color: "var(--accent-text)" }
                          : { borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-secondary)" }
                      }
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <label className="text-xs" style={{ color: "var(--text-secondary)" }}>What would you like to collaborate on?</label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Share goals, session length, and what deliverables make sense..."
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] resize-none"
                  style={{
                    borderColor: "var(--border-default)",
                    backgroundColor: "var(--bg-input)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              {formError && <p className="mt-2 text-xs text-rose-500">{formError}</p>}

              <button
                type="submit"
                className="mt-5 w-full rounded-full py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                Send proposal
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
