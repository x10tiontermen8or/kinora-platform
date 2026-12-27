"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  MicOff,
  Monitor,
  NotebookPen,
  PhoneOff,
  ShieldCheck,
  Video,
  VideoOff,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { RoomPresenceCursors } from "@/components/RoomPresenceCursors";
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { createClient } from "@/lib/supabase/client";

interface AgendaItem {
  id: string;
  label: string;
  done: boolean;
}

const DEFAULT_AGENDA: AgendaItem[] = [
  { id: "a1", label: "Quick intro & align on expected deliverables", done: false },
  { id: "a2", label: "Core teaching / hands-on pairing block (30m)", done: false },
  { id: "a3", label: "Review takeaway artifact & next steps", done: false },
  { id: "a4", label: "Both confirm attendance & log proof", done: false },
];

const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export default function ExchangeSessionRoomPage() {
  const params = useParams<{ id: string }>();
  const exchangeId = params?.id ?? "session";
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const { toast } = useToast();

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [notes, setNotes] = useState("");
  const [agenda, setAgenda] = useState<AgendaItem[]>(DEFAULT_AGENDA);
  const [ended, setEnded] = useState(false);
  const [saving, setSaving] = useState(false);
  const canPersist = Boolean(supabase && user && isUuid(exchangeId));

  useEffect(() => {
    if (!canPersist || !supabase) return;
    supabase
      .from("session_rooms")
      .select("agenda, shared_notes, duration_minutes, ended_at")
      .eq("exchange_id", exchangeId)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        if (typeof data.shared_notes === "string") setNotes(data.shared_notes);
        if (Array.isArray(data.agenda) && data.agenda.length > 0) {
          setAgenda(data.agenda as AgendaItem[]);
        }
        if (data.ended_at) {
          setEnded(true);
          setRunning(false);
        }
      });
  }, [canPersist, supabase, exchangeId]);

  const persistRoom = useCallback(
    async (opts?: { end?: boolean; nextAgenda?: AgendaItem[] }) => {
      if (!canPersist || !supabase) return false;
      setSaving(true);
      const durationMinutes = Math.max(0, Math.round(seconds / 60));
      const payload: Record<string, unknown> = {
        exchange_id: exchangeId,
        agenda: opts?.nextAgenda ?? agenda,
        shared_notes: notes,
        duration_minutes: durationMinutes,
        updated_at: new Date().toISOString(),
      };
      if (opts?.end) payload.ended_at = new Date().toISOString();

      const { error } = await supabase
        .from("session_rooms")
        .upsert(payload, { onConflict: "exchange_id" });
      setSaving(false);
      if (error) {
        toast(`Could not sync room: ${error.message}`, "error");
        return false;
      }
      return true;
    },
    [canPersist, supabase, exchangeId, agenda, notes, seconds, toast],
  );

  useEffect(() => {
    if (!running || ended) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running, ended]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const toggleAgenda = (id: string) => {
    const next = agenda.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
    setAgenda(next);
    if (canPersist) void persistRoom({ nextAgenda: next });
  };

  const endSession = async () => {
    setRunning(false);
    setEnded(true);
    if (canPersist) {
      const ok = await persistRoom({ end: true });
      if (ok) toast(`Session logged to Supabase (${mm}:${ss}). Attendance proof saved!`, "success");
    } else {
      toast(`Session logged (${mm}:${ss}). Sign in with a live exchange to persist proof.`, "success");
    }
  };

  return (
    <AppShell
      eyebrow="Live Session Room"
      title={`Exchange Room · ${exchangeId.slice(0, 8)}`}
      subtitle="Focused video, screen-share, agenda checklist, and shared notes with automatic attendance logging."
      action={
        <div className="flex items-center gap-2">
          <Badge tone={ended ? "success" : "accent"}>
            <Clock className="h-3 w-3" /> {mm}:{ss}
          </Badge>
          <Link
            href="/exchanges"
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
        </div>
      }
    >
      <RoomPresenceCursors roomId={exchangeId} userName={user?.email?.split("@")[0] ?? "Guest"} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Video Stage */}
        <div className="lg:col-span-8 space-y-4">
          <div className="surface-card rounded-2xl p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className="relative flex aspect-video items-center justify-center rounded-xl border overflow-hidden"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface-elevated)",
                }}
              >
                <div className="text-center">
                  <div
                    className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-lg font-semibold text-white"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    YOU
                  </div>
                  <p className="mt-2 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                    {camOn ? "Camera preview ready" : "Camera turned off"}
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    WebRTC / LiveKit signaling ready
                  </p>
                </div>
                <span
                  className="absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor: "var(--bg-header)",
                    color: "var(--text-primary)",
                  }}
                >
                  You · {micOn ? "Mic On" : "Muted"}
                </span>
              </div>

              <div
                className="relative flex aspect-video items-center justify-center rounded-xl border overflow-hidden"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface-elevated)",
                }}
              >
                <div className="text-center">
                  <div
                    className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border text-lg font-semibold"
                    style={{
                      borderColor: "var(--border-default)",
                      color: "var(--text-primary)",
                    }}
                  >
                    PT
                  </div>
                  <p className="mt-2 text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                    Waiting for partner to join
                  </p>
                </div>
                <span
                  className="absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor: "var(--bg-header)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Exchange Partner
                </span>
              </div>
            </div>

            {/* Room Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setMicOn((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
                style={{
                  borderColor: micOn ? "var(--border-default)" : "#e11d48",
                  backgroundColor: micOn ? "var(--bg-surface-elevated)" : "rgba(225,29,72,0.12)",
                  color: micOn ? "var(--text-primary)" : "#e11d48",
                }}
              >
                {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                {micOn ? "Mic On" : "Muted"}
              </button>
              <button
                type="button"
                onClick={() => setCamOn((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
                style={{
                  borderColor: camOn ? "var(--border-default)" : "#e11d48",
                  backgroundColor: camOn ? "var(--bg-surface-elevated)" : "rgba(225,29,72,0.12)",
                  color: camOn ? "var(--text-primary)" : "#e11d48",
                }}
              >
                {camOn ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                {camOn ? "Camera On" : "Camera Off"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSharing((v) => !v);
                  toast(!sharing ? "Screen share ready (connect LiveKit token in prod)." : "Screen share stopped.", "info");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
                style={{
                  borderColor: sharing ? "var(--accent)" : "var(--border-default)",
                  backgroundColor: sharing ? "var(--bg-surface-elevated)" : "transparent",
                  color: sharing ? "var(--accent-text)" : "var(--text-primary)",
                }}
              >
                <Monitor className="h-3.5 w-3.5" />
                {sharing ? "Sharing" : "Share Screen"}
              </button>
              {!ended ? (
                <button
                  type="button"
                  onClick={endSession}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-rose-700"
                >
                  <PhoneOff className="h-3.5 w-3.5" /> End &amp; Log Proof
                </button>
              ) : (
                <Badge tone="success">
                  <ShieldCheck className="h-3.5 w-3.5" /> Attendance Logged ({mm}:{ss})
                </Badge>
              )}
            </div>
          </div>

          {/* Shared Notes */}
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                <NotebookPen className="h-4 w-4" style={{ color: "var(--accent)" }} />
                Shared session notes
              </h2>
              <Button
                variant="secondary"
                disabled={saving}
                onClick={async () => {
                  if (canPersist) {
                    const ok = await persistRoom();
                    if (ok) toast("Notes synced to Supabase!", "success");
                  } else {
                    toast("Notes saved locally for this preview session.", "info");
                  }
                }}
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {canPersist ? "Save to Supabase" : "Save notes"}
              </Button>
            </div>
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write key takeaways, links, action items, or deliverable specs during the call..."
              className="w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none resize-none focus:border-[var(--accent)]"
              style={{
                borderColor: "var(--border-default)",
                backgroundColor: "var(--bg-input)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        </div>

        {/* Right: Session Agenda */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>
              Session checklist
            </h2>
            <div className="space-y-2">
              {agenda.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleAgenda(item.id)}
                  className="flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
                  style={{
                    borderColor: item.done ? "rgba(16, 185, 129, 0.35)" : "var(--border-subtle)",
                    backgroundColor: item.done ? "rgba(16, 185, 129, 0.08)" : "var(--bg-surface-elevated)",
                    color: item.done ? "#10b981" : "var(--text-primary)",
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className={item.done ? "line-through opacity-85" : ""}>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Trust protection
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Attendance timestamps and completed checklist items stay tied to this exchange so
              disputes resolve fairly and credits only release after mutual sign-off.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
