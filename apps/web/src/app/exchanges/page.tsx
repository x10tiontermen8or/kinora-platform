"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Exchange } from "@kinora/types";
import { Calendar, CheckCircle2, Clock, Coins, Database, Flag, RefreshCw, Repeat2, Search, Star, Video } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useI18n } from "@/components/I18nProvider";
import { DisputeModal } from "@/components/DisputeModal";
import { OrigamiDrawer3D } from "@/components/OrigamiDrawer3D";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { ResizableSplitPane } from "@/components/ResizableSplitPane";
import { ReviewAndSafetyModal } from "@/components/ReviewAndSafetyModal";
import { useToast } from "@/components/ToastProvider";
import { ErrorBanner } from "@/components/ui";
import { buildExchangeIcs, downloadIcsFile } from "@/lib/calendar";
import { INITIAL_EXCHANGES } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";

const TABS = ["ALL", "ACTIVE", "PENDING", "COMPLETED"] as const;
type Tab = (typeof TABS)[number];

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: "bg-sky-500/15 text-sky-300 border-sky-400/25",
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-400/25",
  SUBMITTED: "bg-violet-500/15 text-violet-300 border-violet-400/25",
  COMPLETED: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
};

interface PendingRequestRow {
  id: string;
  sender_id: string;
  receiver_id: string;
  exchange_type: "DIRECT" | "CREDIT" | "CIRCULAR" | "MISSION";
  description: string;
  proposed_credits: number | null;
  status: string;
  created_at: string;
}

export default function ExchangesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, refreshProfile } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("ALL");
  const [search, setSearch] = useState("");
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [exchanges, setExchanges] = useState<Exchange[]>(INITIAL_EXCHANGES);
  const [liveRequests, setLiveRequests] = useState<PendingRequestRow[]>([]);
  const [liveExchanges, setLiveExchanges] = useState<Exchange[]>([]);
  const [hasLiveData, setHasLiveData] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [safetyModal, setSafetyModal] = useState<{
    mode: "review" | "report";
    targetName: string;
    targetUserId: string;
    exchangeId: string;
  } | null>(null);
  const [disputeTarget, setDisputeTarget] = useState<{ id: string; title: string } | null>(null);

  const loadLive = useCallback(async () => {
    if (!supabase || !user) {
      setLiveRequests([]);
      setLiveExchanges([]);
      setHasLiveData(false);
      return;
    }

    setLoadError(null);
    const [{ data: reqs, error: reqErr }, { data: exRows, error: exErr }] = await Promise.all([
      supabase
        .from("exchange_requests")
        .select("id, sender_id, receiver_id, exchange_type, description, proposed_credits, status, created_at")
        .eq("status", "PENDING")
        .order("created_at", { ascending: false }),
      supabase
        .from("exchanges")
        .select("id, exchange_type, status, title, agreed_credits, updated_at, exchange_participants(user_id, role, completion_confirmed_at)")
        .order("updated_at", { ascending: false }),
    ]);
    if (reqErr || exErr) {
      setLoadError((reqErr ?? exErr)?.message ?? "Could not load exchanges.");
      return;
    }

    const mappedReqs = (reqs ?? []) as PendingRequestRow[];
    const mappedEx: Exchange[] = ((exRows ?? []) as Array<{
      id: string;
      exchange_type: Exchange["type"];
      status: Exchange["status"];
      title: string;
      agreed_credits: number | null;
      updated_at: string;
      exchange_participants: Array<{
        user_id: string;
        role: string;
        completion_confirmed_at: string | null;
      }>;
    }>).map((r) => ({
      id: r.id,
      type: r.exchange_type,
      status: r.status,
      title: r.title,
      description: `Live ${r.exchange_type.toLowerCase()} exchange synced with Supabase.`,
      creditAmount: r.agreed_credits ?? undefined,
      scheduleLabel: "Live exchange",
      updatedAt: new Date(r.updated_at).toLocaleDateString(),
      participants: (r.exchange_participants ?? []).map((p) => ({
        userId: p.user_id,
        name: p.user_id === user.id ? "You" : "Partner",
        initials: p.user_id === user.id ? "YOU" : "PT",
        role: p.role,
        offers: p.role,
        completionConfirmed: Boolean(p.completion_confirmed_at),
      })),
    }));

    setLiveRequests(mappedReqs);
    setLiveExchanges(mappedEx);
    setHasLiveData(mappedReqs.length > 0 || mappedEx.length > 0);
  }, [supabase, user]);

  useEffect(() => {
    loadLive();
  }, [loadLive]);

  const handleAcceptRequest = async (requestId: string) => {
    if (!supabase) return;
    setActionMsg(null);
    const { error } = await supabase.rpc("accept_exchange_request", { p_request_id: requestId });
    if (error) setActionMsg(error.message);
    else {
      setActionMsg("Exchange accepted! Both participants can now confirm completion.");
      await loadLive();
    }
  };

  const confirmMyPart = async (exchangeId: string) => {
    const isUuid = /^[0-9a-f-]{36}$/i.test(exchangeId);
    if (isUuid && supabase && user) {
      setActionMsg(null);
      const { data, error } = await supabase.rpc("confirm_exchange_completion", {
        p_exchange_id: exchangeId,
      });
      if (error) {
        setActionMsg(error.message);
      } else {
        setActionMsg(
          data === "COMPLETED"
            ? "Both sides confirmed — exchange completed & ledger settled!"
            : "Your completion is recorded. Waiting for your partner.",
        );
        await loadLive();
        await refreshProfile();
      }
      return;
    }

    // Demo fallback state update
    setExchanges((prev) =>
      prev.map((ex) => {
        if (ex.id !== exchangeId) return ex;
        const participants = ex.participants.map((p) =>
          p.userId === "u-gaurav" ? { ...p, completionConfirmed: true } : p,
        );
        const allConfirmed = participants.every((p) => p.completionConfirmed);
        return {
          ...ex,
          participants,
          status: allConfirmed ? "COMPLETED" : ex.status === "PENDING" ? "ACTIVE" : ex.status,
          updatedAt: "Just now",
        };
      }),
    );
  };

  const listToDisplay = hasLiveData ? liveExchanges : exchanges;
  const query = search.trim().toLowerCase();
  const visible = listToDisplay.filter((ex) => {
    const matchesTab =
      tab === "ALL"
        ? true
        : tab === "ACTIVE"
          ? ex.status === "ACTIVE" || ex.status === "SUBMITTED"
          : ex.status === tab;
    const matchesSearch =
      !query ||
      ex.title.toLowerCase().includes(query) ||
      ex.type.toLowerCase().includes(query) ||
      ex.description.toLowerCase().includes(query) ||
      ex.participants.some((p) => p.name.toLowerCase().includes(query));
    return matchesTab && matchesSearch;
  });

  return (
    <AppShell
      eyebrow={t("exch.eyebrow")}
      title={t("exch.title")}
      subtitle={t("exch.subtitle")}
      action={
        user ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
            <Database className="h-3.5 w-3.5" />
            {hasLiveData ? "Live Supabase records" : "Connected (showing samples)"}
          </span>
        ) : undefined
      }
    >
      {loadError && (
        <div className="mb-6">
          <ErrorBanner message={loadError} onRetry={loadLive} />
        </div>
      )}

      {actionMsg && (
        <div className="mb-6 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {actionMsg}
        </div>
      )}

      {/* Incoming / pending live exchange requests */}
      {liveRequests.length > 0 && (
        <div className="mb-8 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
            Pending live requests ({liveRequests.length})
          </p>
          {liveRequests.map((req) => {
            const isReceiver = user && req.receiver_id === user.id;
            return (
              <SpotlightCard key={req.id} className="p-5 border-amber-400/20">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="rounded-full border border-amber-400/25 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                      {req.exchange_type}
                      {req.proposed_credits ? ` · ${req.proposed_credits} cr` : ""}
                    </span>
                    <p className="mt-2 text-sm" style={{ color: "var(--text-primary)" }}>{req.description}</p>
                    <p className="mt-0.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {isReceiver ? "Incoming request" : "Sent by you · awaiting response"}
                    </p>
                  </div>
                  {isReceiver ? (
                    <button
                      onClick={() => handleAcceptRequest(req.id)}
                      className="rounded-full px-4 py-2 text-xs font-semibold hover:opacity-90 cursor-pointer shrink-0"
                      style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                    >
                      Accept request
                    </button>
                  ) : (
                    <span className="text-xs shrink-0" style={{ color: "var(--text-muted)" }}>Pending</span>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-full border p-1"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-input)",
          }}
        >
          {TABS.map((tabKey) => {
            const active = tab === tabKey;
            return (
              <button
                key={tabKey}
                onClick={() => setTab(tabKey)}
                className="relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                style={{
                  color: active ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                {active && (
                  <motion.span
                    layoutId="exchange-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full border"
                    style={{
                      backgroundColor: "var(--bg-surface-elevated)",
                      borderColor: "var(--border-subtle)",
                    }}
                  />
                )}
                <span className="relative z-10">
                  {tabKey === "ALL"
                    ? t("exch.all")
                    : tabKey === "ACTIVE"
                      ? t("exch.active")
                      : tabKey === "PENDING"
                        ? t("exch.pending")
                        : t("exch.completed")}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("exch.filterPh")}
            className="w-full rounded-full border py-1.5 pl-9 pr-3 text-xs outline-none focus:border-[var(--accent)]"
            style={{
              borderColor: "var(--border-default)",
              backgroundColor: "var(--bg-input)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      <ResizableSplitPane
        initialRatio={58}
        left={
        <div className="space-y-4">
          {visible.map((ex, i) => {
            const myParticipant = ex.participants.find(
              (p) => p.userId === (user?.id ?? "u-gaurav") || p.userId === "u-gaurav",
            );
            const Icon =
              ex.type === "CIRCULAR" ? RefreshCw : ex.type === "CREDIT" ? Coins : Repeat2;
            const isInspected = (inspectedId ?? visible[0]?.id) === ex.id;
            return (
              <motion.div
                key={ex.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05, ease: EASE_LUXURY }}
                onClick={() => setInspectedId(ex.id)}
                className="cursor-pointer"
              >
                <div
                  className="rounded-2xl transition-all"
                  style={isInspected ? { boxShadow: "0 0 0 1.5px var(--card-hover-border)" } : undefined}
                >
                <SpotlightCard className="p-5 md:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: "var(--border-default)",
                        backgroundColor: "var(--bg-surface-elevated)",
                        color: "var(--accent)",
                      }}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            STATUS_STYLE[ex.status] ?? ""
                          }`}
                          style={STATUS_STYLE[ex.status] ? undefined : { borderColor: "var(--border-default)", color: "var(--text-secondary)" }}
                        >
                          {ex.status}
                        </span>
                        <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                          {ex.type}
                          {ex.creditAmount ? ` · ${ex.creditAmount} credits` : ""}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold" style={{ color: "var(--text-primary)" }}>{ex.title}</h3>
                      <p className="mt-1 max-w-2xl text-sm" style={{ color: "var(--text-secondary)" }}>{ex.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs shrink-0" style={{ color: "var(--text-muted)" }}>
                    <Clock className="h-3.5 w-3.5" />
                    <span>{ex.scheduleLabel}</span>
                    {ex.status !== "COMPLETED" && (
                      <button
                        type="button"
                        onClick={() => {
                          const ics = buildExchangeIcs({
                            title: `KINORA Exchange: ${ex.title}`,
                            description: ex.description,
                            startIso: new Date(Date.now() + 86400_000).toISOString(),
                          });
                          downloadIcsFile(`kinora-exchange-${ex.id}.ics`, ics);
                          toast("Calendar invite (.ics) downloaded!", "success");
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)]"
                        style={{
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-secondary)",
                        }}
                        title="Add to calendar (.ics)"
                        aria-label="Download calendar invite"
                      >
                        <Calendar className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className="mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    {ex.participants.map((p) => (
                      <div
                        key={p.userId}
                        className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
                        style={
                          p.completionConfirmed
                            ? { borderColor: "rgba(16, 185, 129, 0.35)", backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10b981" }
                            : { borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)", color: "var(--text-primary)" }
                        }
                      >
                        <span className="font-semibold">{p.initials}</span>
                        <span style={{ color: p.completionConfirmed ? "#10b981" : "var(--text-secondary)" }}>· {p.offers}</span>
                        {p.completionConfirmed && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        )}
                      </div>
                    ))}
                  </div>

                  {myParticipant && !myParticipant.completionConfirmed && ex.status !== "COMPLETED" ? (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        href={`/exchanges/${ex.id}/room`}
                        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-medium hover:bg-[var(--bg-hover)]"
                        style={{
                          borderColor: "var(--accent)",
                          color: "var(--accent-text)",
                          backgroundColor: "var(--bg-surface-elevated)",
                        }}
                      >
                        <Video className="h-3 w-3" /> {t("exch.sessionRoom")}
                      </Link>
                      <button
                        onClick={() => setDisputeTarget({ id: ex.id, title: ex.title })}
                        className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] font-medium text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                      >
                        {t("exch.dispute")}
                      </button>
                      <button
                        onClick={() => confirmMyPart(ex.id)}
                        className="rounded-full px-4 py-2 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                        style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                      >
                        {ex.status === "PENDING" ? t("exch.accept") : t("exch.confirm")}
                      </button>
                    </div>
                  ) : ex.status !== "COMPLETED" ? (
                    <span className="text-xs shrink-0" style={{ color: "var(--text-muted)" }}>
                      {t("exch.waiting")}
                    </span>
                  ) : (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                      <button
                        onClick={() => {
                          const partner = ex.participants.find(
                            (p) => p.userId !== (user?.id ?? "u-gaurav"),
                          ) ?? ex.participants[0];
                          setSafetyModal({
                            mode: "review",
                            targetName: partner.name,
                            targetUserId: partner.userId,
                            exchangeId: ex.id,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-medium hover:bg-[var(--bg-hover)] cursor-pointer"
                        style={{ borderColor: "var(--accent)", color: "var(--accent-text)", backgroundColor: "var(--bg-surface-elevated)" }}
                      >
                        <Star className="h-3 w-3" /> Leave review
                      </button>
                      <button
                        onClick={() => {
                          const partner = ex.participants.find(
                            (p) => p.userId !== (user?.id ?? "u-gaurav"),
                          ) ?? ex.participants[0];
                          setSafetyModal({
                            mode: "report",
                            targetName: partner.name,
                            targetUserId: partner.userId,
                            exchangeId: ex.id,
                          });
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border hover:border-rose-500/40 hover:text-rose-500 cursor-pointer"
                        style={{ borderColor: "var(--border-default)", color: "var(--text-muted)" }}
                        title="Report or block"
                      >
                        <Flag className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </SpotlightCard>
              </div>
            </motion.div>
          );
        })}
        </div>
        }
        right={
        (() => {
          const active = visible.find((v) => v.id === inspectedId) ?? visible[0];
          if (!active) return null;
          return (
            <aside className="hidden lg:block sticky top-20">
              <OrigamiDrawer3D key={active.id}>
              <div className="surface-card depth-card-3d rounded-2xl p-6 space-y-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-text)" }}>
                      Live Exchange Inspector · {active.type}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                      {active.title}
                    </h3>
                  </div>
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase"
                    style={{ borderColor: "var(--card-hover-border)", color: "var(--text-primary)", backgroundColor: "var(--card-hover-glow)" }}
                  >
                    {active.status}
                  </span>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {active.description}
                </p>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}>
                    <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Schedule</p>
                    <p className="mt-1 font-medium" style={{ color: "var(--text-primary)" }}>{active.scheduleLabel}</p>
                  </div>
                  <div className="rounded-xl border p-3" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}>
                    <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Credits / Terms</p>
                    <p className="mt-1 font-medium" style={{ color: "var(--text-primary)" }}>
                      {active.creditAmount ? `${active.creditAmount} cr escrow` : "Direct 1:1 swap"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
                    Participants ({active.participants.length})
                  </p>
                  {active.participants.map((p) => (
                    <div
                      key={p.userId}
                      className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
                      style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
                    >
                      <div>
                        <p className="font-semibold" style={{ color: "var(--text-primary)" }}>{p.name}</p>
                        <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>Offers {p.offers}</p>
                      </div>
                      <span className={p.completionConfirmed ? "text-emerald-500 font-medium text-[11px]" : "text-[11px]"} style={p.completionConfirmed ? undefined : { color: "var(--text-muted)" }}>
                        {p.completionConfirmed ? "✓ Confirmed" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  <Link
                    href={`/exchanges/${active.id}/room`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold hover:opacity-90"
                    style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                  >
                    <Video className="h-3.5 w-3.5" /> Open Live Room
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const ics = buildExchangeIcs({
                        title: `KINORA Exchange: ${active.title}`,
                        description: active.description,
                        startIso: new Date(Date.now() + 86400_000).toISOString(),
                      });
                      downloadIcsFile(`kinora-exchange-${active.id}.ics`, ics);
                      toast("Calendar invite (.ics) downloaded!", "success");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                  >
                    <Calendar className="h-3.5 w-3.5" /> .ics
                  </button>
                </div>
              </div>
              </OrigamiDrawer3D>
            </aside>
          );
        })()
        }
      />

      <ReviewAndSafetyModal
        open={Boolean(safetyModal)}
        mode={safetyModal?.mode ?? "review"}
        targetName={safetyModal?.targetName ?? ""}
        targetUserId={safetyModal?.targetUserId ?? ""}
        exchangeId={safetyModal?.exchangeId}
        onClose={() => setSafetyModal(null)}
      />

      <DisputeModal
        open={Boolean(disputeTarget)}
        exchangeId={disputeTarget?.id ?? ""}
        exchangeTitle={disputeTarget?.title ?? ""}
        onClose={() => setDisputeTarget(null)}
        onDisputed={() => loadLive()}
      />
    </AppShell>
  );
}
