"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Crown,
  Hand,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Monitor,
  NotebookPen,
  PhoneOff,
  Share2,
  ShieldCheck,
  Unlock,
  UserCheck,
  UserMinus,
  Users,
  UserX,
  Video,
  VideoOff,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { LiveCodePad } from "@/components/LiveCodePad";
import { LiveWhiteboard } from "@/components/LiveWhiteboard";
import { PulseDot } from "@/components/PulseDot";
import { RoomPresenceCursors } from "@/components/RoomPresenceCursors";
import { SessionCopilot } from "@/components/SessionCopilot";
import { ShareModal } from "@/components/ShareModal";
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { createClient } from "@/lib/supabase/client";

interface AgendaItem {
  id: string;
  label: string;
  done: boolean;
}

interface Participant {
  id: string;
  name: string;
  initials: string;
  isYou: boolean;
  muted: boolean;
  camOn: boolean;
  handRaised: boolean;
  status: "ADMITTED" | "WAITING";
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
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const myName = profile?.full_name || user?.email?.split("@")[0] || "You";
  const myInitials = myName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [roomLocked, setRoomLocked] = useState(true);
  const [hostId, setHostId] = useState<string>("me");
  const [panelTab, setPanelTab] = useState<"people" | "checklist">("people");
  const [collabTab, setCollabTab] = useState<"notes" | "whiteboard" | "code">("notes");
  const [shareOpen, setShareOpen] = useState(false);

  // Multi-participant room roster + waiting lobby preview
  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: "me",
      name: myName,
      initials: myInitials || "Y",
      isYou: true,
      muted: false,
      camOn: false,
      handRaised: false,
      status: "ADMITTED",
    },
    {
      id: "p-ananya",
      name: "Ananya Verma",
      initials: "AV",
      isYou: false,
      muted: true,
      camOn: false,
      handRaised: false,
      status: "WAITING",
    },
    {
      id: "p-rohan",
      name: "Rohan Mehta",
      initials: "RM",
      isYou: false,
      muted: false,
      camOn: false,
      handRaised: false,
      status: "WAITING",
    },
  ]);

  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [notes, setNotes] = useState("");
  const [agenda, setAgenda] = useState<AgendaItem[]>(DEFAULT_AGENDA);
  const [ended, setEnded] = useState(false);
  const [saving, setSaving] = useState(false);
  const canPersist = Boolean(supabase && user && isUuid(exchangeId));
  const isHost = hostId === "me";

  const admitted = participants.filter((p) => p.status === "ADMITTED");
  const waiting = participants.filter((p) => p.status === "WAITING");

  // Keep own participant card synced with live mic/cam/hand state
  useEffect(() => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === "me"
          ? { ...p, name: myName, initials: myInitials || "Y", muted: !micOn, camOn, handRaised }
          : p,
      ),
    );
  }, [myName, myInitials, micOn, camOn, handRaised]);

  // Strictly ephemeral: immediately stop all tracks & erase video refs (never recorded)
  const stopAllMedia = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    if (screenVideoRef.current) {
      screenVideoRef.current.srcObject = null;
    }
    setCamOn(false);
    setSharing(false);
  }, []);

  const startCamera = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCamError("Camera/microphone API is not supported in this browser.");
      return;
    }
    setCamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      stream.getAudioTracks().forEach((t) => {
        t.enabled = micOn;
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setCamOn(true);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.name === "NotAllowedError"
            ? "Camera permission denied. Allow camera & mic in your browser address bar, then retry."
            : err.message
          : "Could not access camera.";
      setCamError(msg);
      setCamOn(false);
    }
  }, [micOn]);

  const toggleCamera = async () => {
    if (camOn) {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      if (localVideoRef.current) localVideoRef.current.srcObject = null;
      setCamOn(false);
      toast("Camera stopped — live stream cleared from memory.", "info");
    } else {
      await startCamera();
    }
  };

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = next;
      });
    }
  };

  const toggleScreenShare = async () => {
    if (sharing) {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
      }
      if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
      setSharing(false);
      toast("Screen share stopped and cleared.", "info");
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getDisplayMedia) {
      toast("Screen sharing is not supported in this browser.", "error");
      return;
    }

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      screenStreamRef.current = screenStream;
      const videoTrack = screenStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
          screenStreamRef.current = null;
          setSharing(false);
        };
      }
      setSharing(true);
      toast("Screen share is live (not recorded).", "success");
    } catch {
      // User dismissed share picker
    }
  };

  useEffect(() => {
    if (sharing && screenVideoRef.current && screenStreamRef.current) {
      screenVideoRef.current.srcObject = screenStreamRef.current;
    }
  }, [sharing]);

  useEffect(() => {
    if (camOn && localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  }, [camOn]);

  useEffect(() => {
    const handleUnload = () => stopAllMedia();
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      stopAllMedia();
    };
  }, [stopAllMedia]);

  // Host actions
  const admitParticipant = (id: string) => {
    if (!isHost) return;
    const p = participants.find((x) => x.id === id);
    setParticipants((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: "ADMITTED" } : x)),
    );
    if (p) toast(`${p.name} admitted to the room.`, "success");
  };

  const declineOrRemove = (id: string) => {
    if (!isHost || id === "me") return;
    const p = participants.find((x) => x.id === id);
    setParticipants((prev) => prev.filter((x) => x.id !== id));
    if (p) toast(`${p.name} ${p.status === "WAITING" ? "declined" : "removed from room"}.`, "info");
  };

  const muteParticipant = (id: string) => {
    if (!isHost) return;
    setParticipants((prev) => prev.map((x) => (x.id === id ? { ...x, muted: true } : x)));
    if (id === "me" && micOn) toggleMic();
    toast("Participant muted by host.", "info");
  };

  const muteAll = () => {
    if (!isHost) return;
    setParticipants((prev) => prev.map((x) => (x.id === hostId ? x : { ...x, muted: true })));
    toast("Muted all participants.", "info");
  };

  const transferHost = (newHostId: string) => {
    if (!isHost || newHostId === hostId) return;
    const p = participants.find((x) => x.id === newHostId);
    setHostId(newHostId);
    if (p) toast(`${p.name} is now the Host and controls the lobby.`, "success");
  };

  // Load persisted notes/agenda (never video)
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
    stopAllMedia();
    setRunning(false);
    setEnded(true);
    if (canPersist) {
      const ok = await persistRoom({ end: true });
      if (ok) toast(`Session ended (${mm}:${ss}). Live video cleared & attendance logged.`, "success");
    } else {
      toast(`Session ended (${mm}:${ss}). All live video & audio erased immediately.`, "success");
    }
  };

  const roomUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/exchanges/${exchangeId}/room`
      : `https://kinora.app/exchanges/${exchangeId}/room`;

  const gridCols =
    admitted.length <= 1
      ? "sm:grid-cols-1 max-w-2xl mx-auto"
      : admitted.length === 2
        ? "sm:grid-cols-2"
        : "sm:grid-cols-2 xl:grid-cols-3";

  return (
    <AppShell
      eyebrow="Meeting Portal · Live Only"
      title={`Room · ${exchangeId.slice(0, 8)}`}
      subtitle="Multi-participant meeting room with host controls & waiting lobby. Zero recording — video erases the instant you leave."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success">
            <PulseDot size={6} /> Live only · Not recorded
          </Badge>
          <Badge tone={ended ? "success" : "accent"}>
            <Clock className="h-3 w-3" /> {mm}:{ss}
          </Badge>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            <Share2 className="h-3.5 w-3.5" /> Invite
          </button>
          <Link
            href="/exchanges"
            onClick={() => stopAllMedia()}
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
      <RoomPresenceCursors roomId={exchangeId} userName={myName} />

      {/* Host Lobby Banner (shows automatically when someone is waiting) */}
      {isHost && waiting.length > 0 && !ended && (
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs"
          style={{
            borderColor: "var(--accent)",
            backgroundColor: "var(--bg-surface-elevated)",
          }}
        >
          <span className="flex items-center gap-2 font-medium" style={{ color: "var(--text-primary)" }}>
            <UserCheck className="h-4 w-4" style={{ color: "var(--accent)" }} />
            <strong>{waiting.length}</strong>{" "}
            {waiting.length === 1 ? "person is" : "people are"} waiting in the lobby ({waiting.map((w) => w.name).join(", ")})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPanelTab("people")}
              className="rounded-full border px-3 py-1 font-medium cursor-pointer"
              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
            >
              Review lobby
            </button>
            <button
              type="button"
              onClick={() => waiting.forEach((w) => admitParticipant(w.id))}
              className="rounded-full px-3.5 py-1 font-semibold cursor-pointer"
              style={{
                backgroundColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)",
              }}
            >
              Admit all
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Video Stage */}
        <div className="lg:col-span-8 space-y-4">
          <div className="surface-card rounded-2xl p-4">
            {/* Multi-participant responsive grid */}
            <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
              {admitted.map((p) => {
                const pIsHost = p.id === hostId;
                return (
                  <div
                    key={p.id}
                    className="relative flex aspect-video items-center justify-center rounded-xl border overflow-hidden"
                    style={{
                      borderColor: p.isYou && camOn ? "var(--accent)" : "var(--border-subtle)",
                      backgroundColor: "var(--bg-surface-elevated)",
                    }}
                  >
                    {p.isYou ? (
                      <>
                        <video
                          ref={localVideoRef}
                          autoPlay
                          playsInline
                          muted
                          className={`h-full w-full object-cover -scale-x-100 ${camOn ? "block" : "hidden"}`}
                        />
                        {!camOn && (
                          <div className="text-center px-4">
                            <div
                              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-lg font-semibold text-white"
                              style={{ backgroundColor: "var(--accent)" }}
                            >
                              {p.initials}
                            </div>
                            <p className="mt-2 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                              {ended ? "Session ended · stream erased" : "Camera is off"}
                            </p>
                            {!ended && (
                              <button
                                type="button"
                                onClick={() => void startCamera()}
                                className="mt-3 rounded-full px-4 py-1.5 text-[11px] font-semibold cursor-pointer transition-opacity hover:opacity-90"
                                style={{
                                  backgroundColor: "var(--btn-primary-bg)",
                                  color: "var(--btn-primary-text)",
                                }}
                              >
                                Start Live Camera
                              </button>
                            )}
                            {camError && (
                              <p className="mt-2 text-[10px] text-rose-500 max-w-[220px] mx-auto">
                                {camError}
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center px-4">
                        <div
                          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border text-lg font-semibold"
                          style={{
                            borderColor: "var(--border-default)",
                            color: "var(--text-primary)",
                          }}
                        >
                          {p.initials}
                        </div>
                        <p className="mt-2 text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                          {p.name}
                        </p>
                        <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                          Connected to room
                        </p>
                      </div>
                    )}

                    {/* Top badges: Host crown + Raised hand */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      {pIsHost && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Crown className="h-2.5 w-2.5" /> Host
                        </span>
                      )}
                      {p.handRaised && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Hand className="h-2.5 w-2.5" /> Raised
                        </span>
                      )}
                    </div>

                    {/* Bottom name & mic badge */}
                    <span
                      className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: "var(--bg-header)",
                        color: "var(--text-primary)",
                      }}
                    >
                      {p.camOn && <PulseDot size={6} color="#10b981" />}
                      {p.isYou ? "You" : p.name.split(" ")[0]} · {p.muted ? "Muted" : "Mic On"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Dedicated Full-Width Screen Share Stage (only shown while sharing) */}
            {sharing && (
              <div
                className="mt-3 overflow-hidden rounded-xl border"
                style={{
                  borderColor: "var(--accent)",
                  backgroundColor: "var(--bg-surface-elevated)",
                }}
              >
                <div
                  className="flex items-center justify-between border-b px-3 py-2 text-xs"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="flex items-center gap-2 font-medium" style={{ color: "var(--text-primary)" }}>
                    <PulseDot size={6} color="#10b981" />
                    Your Live Screen Share · Not recorded
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleScreenShare()}
                    className="rounded-full px-3 py-1 text-[10px] font-semibold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
                  >
                    Stop Sharing
                  </button>
                </div>
                <video
                  ref={screenVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="aspect-video w-full object-contain bg-black"
                />
              </div>
            )}

            {/* Google Meet / Teams Control Dock */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={toggleMic}
                disabled={ended}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer disabled:opacity-50"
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
                onClick={() => void toggleCamera()}
                disabled={ended}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer disabled:opacity-50"
                style={{
                  borderColor: camOn ? "var(--accent)" : "var(--border-default)",
                  backgroundColor: camOn ? "var(--bg-surface-elevated)" : "transparent",
                  color: camOn ? "var(--accent-text)" : "var(--text-primary)",
                }}
              >
                {camOn ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                {camOn ? "Stop Camera" : "Camera"}
              </button>
              <button
                type="button"
                onClick={() => void toggleScreenShare()}
                disabled={ended}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer disabled:opacity-50"
                style={{
                  borderColor: sharing ? "var(--accent)" : "var(--border-default)",
                  backgroundColor: sharing ? "var(--bg-surface-elevated)" : "transparent",
                  color: sharing ? "var(--accent-text)" : "var(--text-primary)",
                }}
              >
                <Monitor className="h-3.5 w-3.5" />
                {sharing ? "Stop Sharing" : "Share Screen"}
              </button>
              <button
                type="button"
                onClick={() => setHandRaised((h) => !h)}
                disabled={ended}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer disabled:opacity-50"
                style={{
                  borderColor: handRaised ? "var(--accent)" : "var(--border-default)",
                  backgroundColor: handRaised ? "var(--bg-surface-elevated)" : "transparent",
                  color: handRaised ? "var(--accent-text)" : "var(--text-primary)",
                }}
              >
                <Hand className="h-3.5 w-3.5" />
                {handRaised ? "Lower" : "Raise"}
              </button>
              {isHost && (
                <button
                  type="button"
                  onClick={() => {
                    setRoomLocked((l) => !l);
                    toast(!roomLocked ? "Lobby enabled — host must admit new guests." : "Room opened — guests join directly.", "info");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer"
                  style={{
                    borderColor: roomLocked ? "var(--accent)" : "var(--border-default)",
                    color: roomLocked ? "var(--accent-text)" : "var(--text-primary)",
                  }}
                  title="Toggle Waiting Lobby lock"
                >
                  {roomLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {roomLocked ? "Lobby On" : "Open"}
                </button>
              )}
              {!ended ? (
                <button
                  type="button"
                  onClick={() => void endSession()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-rose-700"
                >
                  <PhoneOff className="h-3.5 w-3.5" /> End
                </button>
              ) : (
                <Badge tone="success">
                  <ShieldCheck className="h-3.5 w-3.5" /> Video Erased · Logged ({mm}:{ss})
                </Badge>
              )}
            </div>
          </div>

          {/* Collaborative Workspace: Notes + Copilot / Whiteboard / Live Code */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex gap-1 rounded-xl border p-1"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
              >
                {(["notes", "whiteboard", "code"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCollabTab(t)}
                    className="rounded-lg px-3 py-1 text-xs font-medium capitalize cursor-pointer"
                    style={{
                      backgroundColor: collabTab === t ? "var(--bg-surface-elevated)" : "transparent",
                      color: collabTab === t ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    {t === "notes" ? "Notes" : t === "whiteboard" ? "Whiteboard" : "Code Pad"}
                  </button>
                ))}
              </div>
              {collabTab === "notes" && (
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
              )}
            </div>

            {collabTab === "notes" && (
              <div>
                <h2 className="sr-only">
                  <NotebookPen className="h-4 w-4" />
                  Shared session notes
                </h2>
                <textarea
                  rows={4}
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
                <SessionCopilot
                  notes={notes}
                  agendaDone={agenda.filter((a) => a.done).length}
                  agendaTotal={agenda.length}
                />
              </div>
            )}

            {collabTab === "whiteboard" && <LiveWhiteboard roomId={exchangeId} />}
            {collabTab === "code" && <LiveCodePad roomId={exchangeId} />}
          </div>
        </div>

        {/* Right Panel: Participants / Host Controls & Checklist */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="surface-card rounded-2xl p-4">
            <div
              className="mb-4 grid grid-cols-2 gap-1 rounded-xl border p-1"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
            >
              <button
                type="button"
                onClick={() => setPanelTab("people")}
                className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: panelTab === "people" ? "var(--bg-surface-elevated)" : "transparent",
                  color: panelTab === "people" ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                <Users className="h-3.5 w-3.5" /> People ({admitted.length})
              </button>
              <button
                type="button"
                onClick={() => setPanelTab("checklist")}
                className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: panelTab === "checklist" ? "var(--bg-surface-elevated)" : "transparent",
                  color: panelTab === "checklist" ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Agenda
              </button>
            </div>

            {panelTab === "people" ? (
              <div className="space-y-4">
                {isHost && admitted.length > 1 && (
                  <button
                    type="button"
                    onClick={muteAll}
                    className="w-full rounded-xl border py-1.5 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                  >
                    Mute all participants
                  </button>
                )}

                {/* Waiting Lobby */}
                {waiting.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--accent-text)" }}>
                      Waiting Lobby ({waiting.length})
                    </p>
                    {waiting.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                        style={{
                          borderColor: "var(--accent)",
                          backgroundColor: "var(--bg-surface-elevated)",
                        }}
                      >
                        <span className="truncate font-medium" style={{ color: "var(--text-primary)" }}>
                          {w.name}
                        </span>
                        {isHost ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => admitParticipant(w.id)}
                              className="rounded-lg px-2 py-1 text-[10px] font-semibold cursor-pointer"
                              style={{
                                backgroundColor: "var(--btn-primary-bg)",
                                color: "var(--btn-primary-text)",
                              }}
                            >
                              Admit
                            </button>
                            <button
                              type="button"
                              onClick={() => declineOrRemove(w.id)}
                              className="rounded-lg border p-1 text-rose-500 cursor-pointer"
                              style={{ borderColor: "rgba(244,63,94,0.35)" }}
                              title="Decline"
                            >
                              <UserX className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                            Host reviews
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Admitted Roster + Host Transfer */}
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
                    In meeting ({admitted.length})
                  </p>
                  {admitted.map((p) => {
                    const pIsHost = p.id === hostId;
                    return (
                      <div
                        key={p.id}
                        className="rounded-xl border p-2.5 text-xs space-y-2"
                        style={{
                          borderColor: "var(--border-subtle)",
                          backgroundColor: "var(--bg-surface-elevated)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                              style={{ backgroundColor: p.isYou ? "var(--accent)" : "#475569" }}
                            >
                              {p.initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium flex items-center gap-1" style={{ color: "var(--text-primary)" }}>
                                {p.name}
                                {pIsHost && <Crown className="h-3 w-3 text-amber-500 shrink-0" />}
                              </p>
                              <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                                {pIsHost ? "Host" : p.isYou ? "You" : "Participant"} · {p.muted ? "Muted" : "Unmuted"}
                              </p>
                            </div>
                          </div>
                        </div>

                        {isHost && !p.isYou && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                            <button
                              type="button"
                              onClick={() => transferHost(p.id)}
                              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                            >
                              <Crown className="h-3 w-3 text-amber-500" /> Make Host
                            </button>
                            <button
                              type="button"
                              onClick={() => muteParticipant(p.id)}
                              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                              style={{ borderColor: "var(--border-default)", color: "var(--text-secondary)" }}
                            >
                              <MicOff className="h-3 w-3" /> Mute
                            </button>
                            <button
                              type="button"
                              onClick={() => declineOrRemove(p.id)}
                              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium text-rose-500 cursor-pointer"
                              style={{ borderColor: "rgba(244,63,94,0.3)" }}
                            >
                              <UserMinus className="h-3 w-3" /> Remove
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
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
            )}
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-1.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              {isHost ? "You are the Host" : "Guest mode"}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {isHost
                ? "Admit guests from the lobby, mute or remove participants, lock the room, or pass Host controls to anyone in the call."
                : "Host controls were transferred. Only the current Host can admit guests or manage the room."}
            </p>
          </div>
        </aside>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={roomUrl}
        title="Invite people to this meeting"
        subtitle="Share this live room link. New guests wait in the lobby until the Host admits them."
        shareText="Join my live KINORA session room:"
      />
    </AppShell>
  );
}
