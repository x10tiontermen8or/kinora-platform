"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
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
import { BottomSheet } from "@/components/BottomSheet";
import { useI18n } from "@/components/I18nProvider";
import { CompareTray } from "@/components/CompareTray";
import { IllustratedEmpty } from "@/components/IllustratedEmpty";
import { MatchBreakdownDrawer } from "@/components/MatchBreakdownDrawer";
import { MemberHoverCard } from "@/components/MemberHoverCard";
import { EASE_LUXURY, ScoreRing, SpotlightCard } from "@/components/MotionPrimitives";
import { OrbitalLoopBuilder } from "@/components/OrbitalLoopBuilder";
import { SafeWidgetBoundary } from "@/components/SafeWidgetBoundary";
import { SavedSearchChips } from "@/components/SavedSearchChips";
import { SkillDiffBridge } from "@/components/SkillDiffBridge";
import { SmartFilterBar } from "@/components/SmartFilterBar";
import { TimezoneOverlapBar } from "@/components/TimezoneOverlapBar";

const SkillConstellation = dynamic(() => import("@/components/SkillConstellation").then((m) => m.SkillConstellation), { ssr: false });
const OrbitSphere3D = dynamic(() => import("@/components/OrbitSphere3D").then((m) => m.OrbitSphere3D), { ssr: false });
const SkillGraphCanvas = dynamic(() => import("@/components/SkillGraphCanvas").then((m) => m.SkillGraphCanvas), { ssr: false });
const SkillUniverseCanvas = dynamic(() => import("@/components/SkillUniverseCanvas").then((m) => m.SkillUniverseCanvas), { ssr: false });
const SwipeDiscoverDeck = dynamic(() => import("@/components/SwipeDiscoverDeck").then((m) => m.SwipeDiscoverDeck), { ssr: false });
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
  const [viewMode, setViewMode] = useState<"grid" | "swipe" | "graph">("grid");
  const [compareList, setCompareList] = useState<MatchRecommendation[]>([]);
  const [breakdownMatch, setBreakdownMatch] = useState<MatchRecommendation | null>(null);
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
        m.candidate.skillsOffered.some((s) => s.skillName.toLowerCase().includes(q)) ||
        m.candidate.skillsNeeded.some((s) => s.skillName.toLowerCase().includes(q));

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
            className="shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 text-xs font-medium outline-none cursor-pointer"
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
            {(["grid", "swipe", "graph"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className="rounded-full px-3 py-1.5 text-[11px] font-medium capitalize cursor-pointer transition-colors"
                style={{
                  backgroundColor: viewMode === m ? "var(--bg-surface-elevated)" : "transparent",
                  color: viewMode === m ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                {m === "graph" ? "Constellation" : m === "swipe" ? "Swipe" : "Grid"}
              </button>
            ))}
          </div>
        </div>

        <SmartFilterBar
          options={FILTERS}
          active={filter}
          layoutId="discover-filter-pill"
          onSelect={setFilter}
          onReset={() => setFilter("All")}
        />
      </div>

      {/* Interactive Orbital 3-way circular match spotlight (#9) */}
      <SavedSearchChips
        currentQuery={query}
        currentMode={filter}
        onApply={(preset) => {
          setQuery(preset.query);
          if ((FILTERS as readonly string[]).includes(preset.mode)) {
            setFilter(preset.mode as FilterType);
          }
        }}
      />

      {circularMatches.length > 0 && filter === "All" && !query && (
        <OrbitalLoopBuilder
          match={circularMatches[0]}
          invited={cycleInvited}
          onInvite={() => setCycleInvited(true)}
        />
      )}

      {/* Candidate Grid, Swipe Deck, or Constellation */}
      {viewMode === "swipe" ? (
        <SwipeDiscoverDeck
          matches={filtered}
          onPropose={(match) => {
            setSelected(match);
            setSwapType(match.isMutualDirect ? "DIRECT" : "CREDIT");
            setFormError(null);
          }}
        />
      ) : viewMode === "graph" ? (
        <div className="space-y-5">
          <SafeWidgetBoundary fallbackTitle="3D Skill Globe unavailable">
            <OrbitSphere3D
              onSelectSkill={(skill) => {
                setQuery(skill);
                setViewMode("grid");
              }}
            />
          </SafeWidgetBoundary>
          <SafeWidgetBoundary fallbackTitle="Skill Universe canvas unavailable">
            <SkillUniverseCanvas />
          </SafeWidgetBoundary>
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
      ) : filtered.length === 0 ? (
        <div className="mt-6">
          <IllustratedEmpty
            variant="network"
            title="No matching builders for this filter"
            description="Try widening your city hub or clearing your search to explore more reciprocal swaps."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("All");
                  setHub("All hubs");
                }}
                className="rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                Reset filters
              </button>
            }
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
                          <MemberHoverCard
                            fullName={match.candidate.fullName}
                            username={match.candidate.username}
                            initials={match.candidate.initials}
                            accentGradient={match.candidate.accentGradient}
                            location={match.candidate.location}
                            verified={match.candidate.verified}
                            reliability={match.candidate.reputation.reliability}
                            completedCount={match.candidate.reputation.completedCount}
                            topSkill={match.candidate.skillsOffered[0]?.skillName}
                          >
                            <h3 className="text-sm font-semibold hover:underline cursor-pointer" style={{ color: "var(--text-primary)" }}>
                              {match.candidate.fullName}
                            </h3>
                          </MemberHoverCard>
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
                    <button
                      type="button"
                      onClick={() => setBreakdownMatch(match)}
                      className="rounded-full cursor-pointer transition-transform hover:scale-105"
                      title="Open 5-axis SmartMatch radar breakdown"
                      aria-label={`View ${match.candidate.fullName} match radar breakdown`}
                    >
                      <ScoreRing score={match.matchScore} size={48} strokeWidth={3.5} />
                    </button>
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

                  {/* #11 Dual-side skill exchange bridge */}
                  <div className="mt-4">
                    <SkillDiffBridge
                      give={match.offerMatch[0] ?? match.candidate.skillsNeeded[0]?.skillName ?? "Your skill"}
                      get={match.needMatch[0] ?? match.candidate.skillsOffered[0]?.skillName ?? "Their skill"}
                    />
                  </div>

                  {/* Timezone waking-hour overlap visualizer */}
                  <div className="mt-3">
                    <TimezoneOverlapBar
                      candidateName={match.candidate.fullName}
                      countryCode={match.candidate.countryCode}
                    />
                  </div>

                  {/* Reason + Mini compatibility bar */}
                  <div
                    className="mt-3 rounded-xl border p-3"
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

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      disabled={alreadySent}
                      onClick={() => {
                        setSelected(match);
                        setSwapType(match.isMutualDirect ? "DIRECT" : "CREDIT");
                        setFormError(null);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer disabled:cursor-default"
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
                    <button
                      type="button"
                      onClick={() =>
                        setCompareList((prev) =>
                          prev.some((x) => x.matchId === match.matchId)
                            ? prev.filter((x) => x.matchId !== match.matchId)
                            : [...prev.slice(-2), match],
                        )
                      }
                      className="shrink-0 rounded-full border px-3 py-2.5 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                      style={{
                        borderColor: compareList.some((x) => x.matchId === match.matchId)
                          ? "var(--card-hover-border)"
                          : "var(--border-default)",
                        color: "var(--text-primary)",
                      }}
                      title="Pin to compare side by side"
                    >
                      {compareList.some((x) => x.matchId === match.matchId) ? "Pinned" : "Pin"}
                    </button>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      )}

      {/* Propose Exchange Drawer (swipeable BottomSheet on mobile #2) */}
      <BottomSheet
        open={Boolean(selected)}
        title={selected?.candidate.fullName}
        subtitle="New Exchange Proposal"
        onClose={() => setSelected(null)}
        maxWidthClass="max-w-md"
      >
        {selected && (
          <form onSubmit={handleSubmit}>
            {/* Breakdown bars */}
            <div
              className="grid grid-cols-5 gap-2 rounded-2xl border p-3"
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
          </form>
        )}
      </BottomSheet>
      <MatchBreakdownDrawer
        match={breakdownMatch}
        onClose={() => setBreakdownMatch(null)}
      />
      <CompareTray
        items={compareList}
        onRemove={(id) => setCompareList((p) => p.filter((x) => x.matchId !== id))}
        onClear={() => setCompareList([])}
        onPropose={(match) => {
          setSelected(match);
          setSwapType(match.isMutualDirect ? "DIRECT" : "CREDIT");
          setFormError(null);
        }}
      />
    </AppShell>
  );
}
