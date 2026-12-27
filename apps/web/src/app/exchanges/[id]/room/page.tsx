"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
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
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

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

export default function ExchangeSessionRoomPage() {
  const params = useParams<{ id: string }>();
  const exchangeId = params?.id ?? "session";
  const { toast } = useToast();

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [notes, setNotes] = useState("");
  const [agenda, setAgenda] = useState<AgendaItem[]>(DEFAULT_AGENDA);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (!running || ended) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running, ended]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const toggleAgenda = (id: string) => {
    setAgenda((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  };

  const endSession = () => {
    setRunning(false);
    setEnded(true);
    toast(`Session logged (${mm}:${ss}). Attendance proof saved!`, "success");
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
                onClick={() => toast("Notes saved to session draft!", "success")}
              >
                Save notes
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
