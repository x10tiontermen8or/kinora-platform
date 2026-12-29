"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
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
import { AudioWaveform } from "@/components/AudioWaveform";
import { ConnectionHealthPill } from "@/components/ConnectionHealthPill";
import { LiveCaptionsBar } from "@/components/LiveCaptionsBar";
import { SessionTimerBar } from "@/components/SessionTimerBar";
import { useAuth } from "@/components/AuthProvider";
import { PulseDot } from "@/components/PulseDot";
import { RoomChat } from "@/components/RoomChat";
import { RoomReactions } from "@/components/RoomReactions";
import { SessionCopilot } from "@/components/SessionCopilot";
import { ShareModal } from "@/components/ShareModal";

const LiveCodePad = dynamic(() => import("@/components/LiveCodePad").then((m) => m.LiveCodePad), { ssr: false });
const LiveWhiteboard = dynamic(() => import("@/components/LiveWhiteboard").then((m) => m.LiveWhiteboard), { ssr: false });
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { createClient } from "@/lib/supabase/client";

interface AgendaItem {
  id: string;
  label: string;
  done: boolean;
}

interface LiveMember {
  id: string;
  name: string;
  initials: string;
  joinedAt: number;
  muted: boolean;
  camOn: boolean;
  handRaised: boolean;
  status: "ADMITTED" | "WAITING";
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    ...(process.env.NEXT_PUBLIC_TURN_URL
      ? [
          {
            urls: process.env.NEXT_PUBLIC_TURN_URL,
            username: process.env.NEXT_PUBLIC_TURN_USERNAME || undefined,
            credential: process.env.NEXT_PUBLIC_TURN_CREDENTIAL || undefined,
          },
        ]
      : []),
  ],
};

const DEFAULT_AGENDA: AgendaItem[] = [
  { id: "a1", label: "Quick intro & align on expected deliverables", done: false },
  { id: "a2", label: "Core teaching / hands-on pairing block (30m)", done: false },
  { id: "a3", label: "Review takeaway artifact & next steps", done: false },
  { id: "a4", label: "Both confirm attendance & log proof", done: false },
];

const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

function initialsFor(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

/** Remote participant video element bound safely to a live WebRTC MediaStream. */
function RemoteVideo({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.srcObject = stream;
      void ref.current.play().catch(() => {});
    }
    return () => {
      if (ref.current) ref.current.srcObject = null;
    };
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

export default function ExchangeSessionRoomPage() {
  const params = useParams<{ id: string }>();
  const exchangeId = params?.id ?? "session";
  const supabase = useMemo(() => createClient(), []);
  const { user, profile } = useAuth();
  const { toast } = useToast();

  // Stable unique identity per browser tab/user
  const tabIdRef = useRef<string>("");
  if (!tabIdRef.current) {
    tabIdRef.current = `guest-${Math.random().toString(36).slice(2, 10)}`;
  }
  const myId = user?.id ?? tabIdRef.current;
  const myName = profile?.full_name || user?.email?.split("@")[0] || "Guest";
  const myInitials = initialsFor(myName);
  const joinedAtRef = useRef<number>(Date.now());

  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  // Active peer connections keyed by remote peer ID (camera/mic + dedicated screen share)
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const pendingIceRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const screenPeersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const pendingScreenIceRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const membersRef = useRef<LiveMember[]>([]);

  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [remoteScreen, setRemoteScreen] = useState<{
    peerId: string;
    name: string;
    stream: MediaStream;
  } | null>(null);
  const remoteScreenVideoRef = useRef<HTMLVideoElement | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [roomLocked, setRoomLocked] = useState(false);
  const [myStatus, setMyStatus] = useState<"ADMITTED" | "WAITING">("ADMITTED");
  const [removedByHost, setRemovedByHost] = useState(false);

  const [members, setMembers] = useState<LiveMember[]>([
    {
      id: myId,
      name: myName,
      initials: myInitials,
      joinedAt: joinedAtRef.current,
      muted: false,
      camOn: false,
      handRaised: false,
      status: "ADMITTED",
    },
  ]);

  useEffect(() => {
    membersRef.current = members;
  }, [members]);

  const [explicitHostId, setExplicitHostId] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<"people" | "chat" | "checklist">("people");
  const [collabTab, setCollabTab] = useState<"notes" | "whiteboard" | "code">("notes");
  const [roomLayout, setRoomLayout] = useState<"gallery" | "spotlight" | "focus">("gallery");
  const [shareOpen, setShareOpen] = useState(false);

  const [running, setRunning] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [notes, setNotes] = useState("");
  const [agenda, setAgenda] = useState<AgendaItem[]>(DEFAULT_AGENDA);
  const [ended, setEnded] = useState(false);
  const [saving, setSaving] = useState(false);
  const canPersist = Boolean(supabase && user && isUuid(exchangeId));

  const admitted = useMemo(() => members.filter((m) => m.status === "ADMITTED"), [members]);
  const waiting = useMemo(() => members.filter((m) => m.status === "WAITING"), [members]);

  const hostId = useMemo(() => {
    if (explicitHostId && admitted.some((m) => m.id === explicitHostId)) {
      return explicitHostId;
    }
    if (admitted.length > 0) {
      return [...admitted].sort((a, b) => a.joinedAt - b.joinedAt)[0].id;
    }
    return myId;
  }, [explicitHostId, admitted, myId]);

  const isHost = hostId === myId;
  const hostMember = admitted.find((m) => m.id === hostId);

  // Close & clear a single peer connection
  const closePeer = useCallback((peerId: string) => {
    const pc = peersRef.current.get(peerId);
    if (pc) {
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.close();
      peersRef.current.delete(peerId);
    }
    pendingIceRef.current.delete(peerId);
    setRemoteStreams((prev) => {
      if (!(peerId in prev)) return prev;
      const next = { ...prev };
      delete next[peerId];
      return next;
    });
  }, []);

  const closeScreenPeer = useCallback((peerId: string) => {
    const pc = screenPeersRef.current.get(peerId);
    if (pc) {
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.close();
      screenPeersRef.current.delete(peerId);
    }
    pendingScreenIceRef.current.delete(peerId);
    setRemoteScreen((prev) => (prev?.peerId === peerId ? null : prev));
  }, []);

  const sendScreenOfferTo = useCallback(
    async (peerId: string) => {
      if (peerId === myId || !channelRef.current || !screenStreamRef.current) return;
      try {
        closeScreenPeer(peerId);
        const pc = new RTCPeerConnection(RTC_CONFIG);
        screenStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, screenStreamRef.current!);
        });
        pc.onicecandidate = (e) => {
          if (!e.candidate || !channelRef.current) return;
          void channelRef.current.send({
            type: "broadcast",
            event: "rtc-screen-ice",
            payload: { from: myId, to: peerId, candidate: e.candidate.toJSON() },
          });
        };
        screenPeersRef.current.set(peerId, pc);
        const offer = await pc.createOffer({ offerToReceiveVideo: false, offerToReceiveAudio: false });
        await pc.setLocalDescription(offer);
        void channelRef.current.send({
          type: "broadcast",
          event: "rtc-screen-offer",
          payload: { from: myId, fromName: myName, to: peerId, sdp: offer },
        });
      } catch {
        // Ignore transient screen signaling error
      }
    },
    [myId, myName, closeScreenPeer],
  );

  // Create/get RTCPeerConnection for a remote peer
  const getOrCreatePeer = useCallback(
    (peerId: string): RTCPeerConnection => {
      const existing = peersRef.current.get(peerId);
      if (existing && existing.signalingState !== "closed") return existing;

      const pc = new RTCPeerConnection(RTC_CONFIG);

      // Attach any currently active local camera/mic tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      pc.onicecandidate = (e) => {
        if (!e.candidate || !channelRef.current) return;
        void channelRef.current.send({
          type: "broadcast",
          event: "rtc-ice",
          payload: { from: myId, to: peerId, candidate: e.candidate.toJSON() },
        });
      };

      pc.ontrack = (e) => {
        const incomingStream = e.streams?.[0] ?? new MediaStream([e.track]);
        setRemoteStreams((prev) => ({ ...prev, [peerId]: incomingStream }));
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "disconnected") {
          try {
            pc.restartIce();
          } catch {
            // Browser may not support restartIce in this state
          }
          return;
        }
        if (pc.connectionState === "failed" || pc.connectionState === "closed") {
          setRemoteStreams((prev) => {
            if (!(peerId in prev)) return prev;
            const next = { ...prev };
            delete next[peerId];
            return next;
          });
        }
      };

      peersRef.current.set(peerId, pc);
      return pc;
    },
    [myId],
  );

  // Send a fresh WebRTC offer to a peer (used when camera turns ON or a peer joins)
  const sendOfferTo = useCallback(
    async (peerId: string) => {
      if (peerId === myId || !channelRef.current) return;
      try {
        const pc = getOrCreatePeer(peerId);
        // Ensure latest local tracks are attached before creating offer
        if (localStreamRef.current) {
          const existingTrackIds = new Set(
            pc.getSenders().map((s) => s.track?.id).filter(Boolean),
          );
          localStreamRef.current.getTracks().forEach((track) => {
            if (!existingTrackIds.has(track.id)) {
              pc.addTrack(track, localStreamRef.current!);
            }
          });
        }
        const offer = await pc.createOffer({ offerToReceiveVideo: true, offerToReceiveAudio: true });
        await pc.setLocalDescription(offer);
        void channelRef.current.send({
          type: "broadcast",
          event: "rtc-offer",
          payload: { from: myId, to: peerId, sdp: offer },
        });
      } catch {
        // Ignore transient signaling errors
      }
    },
    [myId, getOrCreatePeer],
  );

  const renegotiateAll = useCallback(() => {
    membersRef.current.forEach((m) => {
      if (m.id !== myId && m.status === "ADMITTED") {
        void sendOfferTo(m.id);
      }
    });
  }, [myId, sendOfferTo]);

  // Real-time Supabase Presence + WebRTC Signaling + Host Controls
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase.channel(`meeting-room:${exchangeId}`, {
      config: {
        presence: { key: myId },
        broadcast: { self: false },
      },
    });

    const syncFromPresence = () => {
      const state = channel.presenceState<LiveMember>();
      const collected: LiveMember[] = [];
      for (const entries of Object.values(state)) {
        if (entries && entries.length > 0) {
          collected.push(entries[entries.length - 1]);
        }
      }
      collected.sort((a, b) => a.joinedAt - b.joinedAt);
      if (collected.length > 0) {
        setMembers(collected);
      }

      // Clean up peers who left
      const activeIds = new Set(collected.map((c) => c.id));
      Array.from(peersRef.current.keys()).forEach((peerId) => {
        if (!activeIds.has(peerId)) closePeer(peerId);
      });
      Array.from(screenPeersRef.current.keys()).forEach((peerId) => {
        if (!activeIds.has(peerId)) closeScreenPeer(peerId);
      });

      // Deterministic offerer (avoid SDP glare): lower ID initiates when joining
      collected.forEach((m) => {
        if (m.id !== myId && !peersRef.current.has(m.id) && myId < m.id) {
          void sendOfferTo(m.id);
        }
        // If we are currently sharing our screen, send it to any newly joined peer
        if (m.id !== myId && screenStreamRef.current && !screenPeersRef.current.has(m.id)) {
          void sendScreenOfferTo(m.id);
        }
      });
    };

    channel
      .on("presence", { event: "sync" }, syncFromPresence)
      .on("presence", { event: "join" }, syncFromPresence)
      .on("presence", { event: "leave" }, syncFromPresence)
      // --- WebRTC Signaling ---
      .on("broadcast", { event: "rtc-offer" }, async ({ payload }) => {
        if (!payload || payload.to !== myId || !payload.from || !payload.sdp) return;
        try {
          const pc = getOrCreatePeer(payload.from);
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          // Flush queued ICE candidates
          const queued = pendingIceRef.current.get(payload.from) ?? [];
          for (const cand of queued) {
            await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
          }
          pendingIceRef.current.delete(payload.from);

          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          void channel.send({
            type: "broadcast",
            event: "rtc-answer",
            payload: { from: myId, to: payload.from, sdp: answer },
          });
        } catch {
          // Ignore malformed/stale SDP
        }
      })
      .on("broadcast", { event: "rtc-answer" }, async ({ payload }) => {
        if (!payload || payload.to !== myId || !payload.from || !payload.sdp) return;
        const pc = peersRef.current.get(payload.from);
        if (!pc) return;
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          const queued = pendingIceRef.current.get(payload.from) ?? [];
          for (const cand of queued) {
            await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
          }
          pendingIceRef.current.delete(payload.from);
        } catch {
          // Ignore stale answer
        }
      })
      .on("broadcast", { event: "rtc-ice" }, async ({ payload }) => {
        if (!payload || payload.to !== myId || !payload.from || !payload.candidate) return;
        const pc = peersRef.current.get(payload.from);
        if (pc && pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(payload.candidate)).catch(() => {});
        } else {
          const list = pendingIceRef.current.get(payload.from) ?? [];
          list.push(payload.candidate);
          pendingIceRef.current.set(payload.from, list);
        }
      })
      .on("broadcast", { event: "cam-stopped" }, ({ payload }) => {
        if (!payload?.from) return;
        setRemoteStreams((prev) => {
          if (!(payload.from in prev)) return prev;
          const next = { ...prev };
          delete next[payload.from];
          return next;
        });
      })
      // --- Dedicated Screen Share WebRTC Signaling ---
      .on("broadcast", { event: "rtc-screen-offer" }, async ({ payload }) => {
        if (!payload || payload.to !== myId || !payload.from || !payload.sdp) return;
        try {
          closeScreenPeer(payload.from);
          const pc = new RTCPeerConnection(RTC_CONFIG);
          pc.onicecandidate = (e) => {
            if (!e.candidate) return;
            void channel.send({
              type: "broadcast",
              event: "rtc-screen-ice",
              payload: { from: myId, to: payload.from, candidate: e.candidate.toJSON() },
            });
          };
          pc.ontrack = (e) => {
            const stream = e.streams?.[0] ?? new MediaStream([e.track]);
            setRemoteScreen({
              peerId: payload.from,
              name: payload.fromName ?? "Participant",
              stream,
            });
          };
          screenPeersRef.current.set(payload.from, pc);
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          const queued = pendingScreenIceRef.current.get(payload.from) ?? [];
          for (const cand of queued) {
            await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
          }
          pendingScreenIceRef.current.delete(payload.from);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          void channel.send({
            type: "broadcast",
            event: "rtc-screen-answer",
            payload: { from: myId, to: payload.from, sdp: answer },
          });
        } catch {
          // Ignore malformed screen SDP
        }
      })
      .on("broadcast", { event: "rtc-screen-answer" }, async ({ payload }) => {
        if (!payload || payload.to !== myId || !payload.from || !payload.sdp) return;
        const pc = screenPeersRef.current.get(payload.from);
        if (!pc) return;
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          const queued = pendingScreenIceRef.current.get(payload.from) ?? [];
          for (const cand of queued) {
            await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
          }
          pendingScreenIceRef.current.delete(payload.from);
        } catch {
          // Ignore stale screen answer
        }
      })
      .on("broadcast", { event: "rtc-screen-ice" }, async ({ payload }) => {
        if (!payload || payload.to !== myId || !payload.from || !payload.candidate) return;
        const pc = screenPeersRef.current.get(payload.from);
        if (pc && pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(payload.candidate)).catch(() => {});
        } else {
          const list = pendingScreenIceRef.current.get(payload.from) ?? [];
          list.push(payload.candidate);
          pendingScreenIceRef.current.set(payload.from, list);
        }
      })
      .on("broadcast", { event: "screen-stopped" }, ({ payload }) => {
        if (payload?.from) closeScreenPeer(payload.from);
      })
      // --- Host Controls ---
      .on("broadcast", { event: "host_change" }, ({ payload }) => {
        if (payload?.hostId) {
          setExplicitHostId(String(payload.hostId));
          toast(
            payload.hostId === myId
              ? "You are now the Host! You control the lobby and room."
              : `${payload.hostName ?? "Another member"} is now the Host.`,
            "info",
          );
        }
      })
      .on("broadcast", { event: "room_lock" }, ({ payload }) => {
        if (typeof payload?.locked === "boolean") {
          setRoomLocked(payload.locked);
        }
      })
      .on("broadcast", { event: "lock_sync_request" }, () => {
        if (isHost && roomLocked) {
          void channel.send({
            type: "broadcast",
            event: "room_lock",
            payload: { locked: true, forLateJoiner: true },
          });
        }
      })
      .on("broadcast", { event: "admit" }, ({ payload }) => {
        if (payload?.targetId === myId) {
          setMyStatus("ADMITTED");
          toast("The Host admitted you into the room!", "success");
        }
      })
      .on("broadcast", { event: "mute" }, ({ payload }) => {
        if (payload?.targetId === myId || payload?.targetId === "ALL") {
          setMicOn(false);
          localStreamRef.current?.getAudioTracks().forEach((t) => {
            t.enabled = false;
          });
          toast("Muted by the Host.", "info");
        }
      })
      .on("broadcast", { event: "unmute" }, ({ payload }) => {
        if (payload?.targetId === myId) {
          setMicOn(true);
          localStreamRef.current?.getAudioTracks().forEach((t) => {
            t.enabled = true;
          });
          toast("Unmuted by the Host.", "success");
        }
      })
      .on("broadcast", { event: "remove" }, ({ payload }) => {
        if (payload?.targetId === myId) {
          localStreamRef.current?.getTracks().forEach((t) => t.stop());
          localStreamRef.current = null;
          setRemovedByHost(true);
          toast("You were removed or declined by the Host.", "error");
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            id: myId,
            name: myName,
            initials: myInitials,
            joinedAt: joinedAtRef.current,
            muted: !micOn,
            camOn,
            handRaised,
            status: myStatus,
          } satisfies LiveMember);
        }
      });

    channelRef.current = channel;

    return () => {
      Array.from(peersRef.current.keys()).forEach((id) => closePeer(id));
      Array.from(screenPeersRef.current.keys()).forEach((id) => closeScreenPeer(id));
      void channel.untrack();
      void supabase.removeChannel(channel);
      channelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, exchangeId, myId]);

  useEffect(() => {
    const ch = channelRef.current;
    if (!ch) return;
    void ch.track({
      id: myId,
      name: myName,
      initials: myInitials,
      joinedAt: joinedAtRef.current,
      muted: !micOn,
      camOn,
      handRaised,
      status: myStatus,
    } satisfies LiveMember);
  }, [myId, myName, myInitials, micOn, camOn, handRaised, myStatus]);

  // Strictly ephemeral cleanup: stop every media track & peer connection immediately
  const stopAllMedia = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
    void channelRef.current?.send({
      type: "broadcast",
      event: "cam-stopped",
      payload: { from: myId },
    });
    void channelRef.current?.send({
      type: "broadcast",
      event: "screen-stopped",
      payload: { from: myId },
    });
    Array.from(screenPeersRef.current.keys()).forEach((id) => closeScreenPeer(id));
    setCamOn(false);
    setSharing(false);
  }, [myId, closeScreenPeer]);

  const startCamera = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCamError("Camera/microphone is not supported in this browser.");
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
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      setCamOn(true);

      // Push live tracks straight to all connected peers immediately
      renegotiateAll();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.name === "NotReadableError" || /in use/i.test(err.message)
            ? "Camera is already in use by another tab or app on this device."
            : err.name === "NotAllowedError"
              ? "Camera permission denied. Allow access in your browser address bar."
              : err.message
          : "Could not access camera.";
      setCamError(msg);
      setCamOn(false);
    }
  }, [micOn, renegotiateAll]);

  const toggleCamera = async () => {
    if (camOn) {
      // Remove tracks from active peers & notify them to clear the tile
      peersRef.current.forEach((pc) => {
        pc.getSenders().forEach((sender) => {
          if (sender.track && localStreamRef.current?.getTracks().includes(sender.track)) {
            pc.removeTrack(sender);
          }
        });
      });
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
      if (localVideoRef.current) localVideoRef.current.srcObject = null;
      void channelRef.current?.send({
        type: "broadcast",
        event: "cam-stopped",
        payload: { from: myId },
      });
      setCamOn(false);
      toast("Camera stopped — live stream erased from memory.", "info");
    } else {
      await startCamera();
    }
  };

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const toggleScreenShare = async () => {
    if (sharing) {
      Array.from(screenPeersRef.current.keys()).forEach((id) => closeScreenPeer(id));
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
      void channelRef.current?.send({
        type: "broadcast",
        event: "screen-stopped",
        payload: { from: myId },
      });
      setSharing(false);
      toast("Screen share stopped and erased.", "info");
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
          Array.from(screenPeersRef.current.keys()).forEach((id) => closeScreenPeer(id));
          if (screenVideoRef.current) screenVideoRef.current.srcObject = null;
          screenStreamRef.current = null;
          void channelRef.current?.send({
            type: "broadcast",
            event: "screen-stopped",
            payload: { from: myId },
          });
          setSharing(false);
        };
      }
      setSharing(true);
      // Broadcast live shared screen to every admitted participant in the room!
      membersRef.current.forEach((m) => {
        if (m.id !== myId && m.status === "ADMITTED") {
          void sendScreenOfferTo(m.id);
        }
      });
      toast("Screen share is streaming live to everyone (not recorded).", "success");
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
    if (remoteScreen && remoteScreenVideoRef.current) {
      remoteScreenVideoRef.current.srcObject = remoteScreen.stream;
      void remoteScreenVideoRef.current.play().catch(() => {});
    }
  }, [remoteScreen]);

  useEffect(() => {
    if (camOn && localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  }, [camOn]);

  // #16 Web Audio AnalyserNode active-speaker border pulse on local microphone
  useEffect(() => {
    if (!camOn || !micOn || !localStreamRef.current) {
      setSpeaking(false);
      return;
    }
    const audioTracks = localStreamRef.current.getAudioTracks();
    if (audioTracks.length === 0) return;

    let ctx: AudioContext | null = null;
    let raf = 0;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const src = ctx.createMediaStreamSource(localStreamRef.current);
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        setSpeaking(rms > 0.045);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } catch {
      // AudioContext unavailable or blocked
    }

    return () => {
      cancelAnimationFrame(raf);
      setSpeaking(false);
      if (ctx) void ctx.close().catch(() => {});
    };
  }, [camOn, micOn]);

  useEffect(() => {
    const onUnload = () => stopAllMedia();
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      stopAllMedia();
    };
  }, [stopAllMedia]);

  // Host actions
  const admitMember = (target: LiveMember) => {
    if (!isHost) return;
    setMembers((prev) => prev.map((m) => (m.id === target.id ? { ...m, status: "ADMITTED" } : m)));
    void channelRef.current?.send({
      type: "broadcast",
      event: "admit",
      payload: { targetId: target.id },
    });
    toast(`${target.name} admitted!`, "success");
  };

  const removeOrDecline = (target: LiveMember) => {
    if (!isHost || target.id === myId) return;
    void channelRef.current?.send({
      type: "broadcast",
      event: "remove",
      payload: { targetId: target.id },
    });
    closePeer(target.id);
    setMembers((prev) => prev.filter((m) => m.id !== target.id));
    toast(`${target.name} removed from the session.`, "info");
  };

  const muteMember = (targetId: string) => {
    if (!isHost) return;
    void channelRef.current?.send({
      type: "broadcast",
      event: "mute",
      payload: { targetId },
    });
    toast(targetId === "ALL" ? "Muted all participants." : "Participant muted.", "info");
  };

  const unmuteMember = (targetId: string) => {
    if (!isHost) return;
    void channelRef.current?.send({
      type: "broadcast",
      event: "unmute",
      payload: { targetId },
    });
    toast("Unmute request sent to participant.", "success");
  };

  const transferHost = (target: LiveMember) => {
    if (!isHost || target.id === myId) return;
    setExplicitHostId(target.id);
    void channelRef.current?.send({
      type: "broadcast",
      event: "host_change",
      payload: { hostId: target.id, hostName: target.name },
    });
    toast(`${target.name} is now the Host!`, "success");
  };

  const toggleLobbyLock = () => {
    if (!isHost) return;
    const next = !roomLocked;
    setRoomLocked(next);
    void channelRef.current?.send({
      type: "broadcast",
      event: "room_lock",
      payload: { locked: next },
    });
    toast(next ? "Waiting lobby locked." : "Room opened — anyone with link can join.", "info");
  };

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
      const payload: Record<string, unknown> = {
        exchange_id: exchangeId,
        agenda: opts?.nextAgenda ?? agenda,
        shared_notes: notes,
        duration_minutes: Math.max(0, Math.round(seconds / 60)),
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
    Array.from(peersRef.current.keys()).forEach((id) => closePeer(id));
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
    roomLayout === "spotlight"
      ? "grid-cols-1"
      : roomLayout === "focus"
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : admitted.length <= 1
          ? "grid-cols-1 max-w-2xl mx-auto"
          : admitted.length <= 4
            ? "grid-cols-1 sm:grid-cols-2"
            : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

  if (removedByHost) {
    return (
      <AppShell
        eyebrow="Meeting Portal"
        title="You left the meeting"
        subtitle="The Host ended your access to this session room."
      >
        <div className="surface-card max-w-md rounded-2xl p-6 space-y-4">
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            All local camera and microphone streams were immediately cleared.
          </p>
          <Link
            href="/exchanges"
            className="inline-flex rounded-full px-5 py-2 text-xs font-semibold"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            Back to Exchanges
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      eyebrow="Meeting Portal · Live P2P Video"
      title={`Room · ${exchangeId.slice(0, 8)}`}
      subtitle={`Peer-to-peer WebRTC live video (${admitted.length} live). Zero recording — streams erase immediately when stopped or closed.`}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success">
            <PulseDot size={6} /> {admitted.length} Live · Not recorded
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
            <strong>{waiting.length}</strong> waiting: {waiting.map((w) => w.name).join(", ")}
          </span>
          <button
            type="button"
            onClick={() => waiting.forEach(admitMember)}
            className="rounded-full px-3.5 py-1 font-semibold cursor-pointer"
            style={{
              backgroundColor: "var(--btn-primary-bg)",
              color: "var(--btn-primary-text)",
            }}
          >
            Admit all
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 min-w-0 space-y-4">
          <div className="surface-card overflow-hidden rounded-2xl p-4 sm:p-5">
            <div className={`grid w-full min-w-0 gap-3 ${gridCols}`}>
              {admitted.map((p) => {
                const isYou = p.id === myId;
                const pIsHost = p.id === hostId;
                const rStream = remoteStreams[p.id];
                const hasRemoteVideo =
                  !isYou && Boolean(rStream) && rStream.getVideoTracks().length > 0 && p.camOn;

                return (
                  <div
                    key={p.id}
                    className="relative flex w-full min-w-0 aspect-video flex-col items-center justify-center rounded-2xl border overflow-hidden pb-9 transition-shadow duration-150"
                    style={{
                      borderColor:
                        isYou && speaking
                          ? "#10b981"
                          : (isYou && camOn) || hasRemoteVideo
                            ? "var(--accent)"
                            : "var(--border-subtle)",
                      boxShadow:
                        isYou && speaking
                          ? "0 0 0 3px rgba(16,185,129,0.55), 0 0 24px rgba(16,185,129,0.35)"
                          : undefined,
                      backgroundColor: "var(--bg-surface-elevated)",
                    }}
                  >
                    {isYou ? (
                      <>
                        <video
                          ref={localVideoRef}
                          autoPlay
                          playsInline
                          muted
                          className={`absolute inset-0 h-full w-full object-cover -scale-x-100 ${camOn ? "block" : "hidden"}`}
                        />
                        {!camOn && (
                          <div className="z-10 flex flex-col items-center text-center px-4">
                            <div
                              className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-semibold text-white"
                              style={{ backgroundColor: "var(--accent)" }}
                            >
                              {p.initials}
                            </div>
                            <p className="mt-2.5 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                              {p.name}
                            </p>
                            {!ended && (
                              <button
                                type="button"
                                onClick={() => void startCamera()}
                                className="mt-2.5 rounded-full px-4 py-1.5 text-[11px] font-semibold cursor-pointer transition-opacity hover:opacity-90"
                                style={{
                                  backgroundColor: "var(--btn-primary-bg)",
                                  color: "var(--btn-primary-text)",
                                }}
                              >
                                Start Live Camera
                              </button>
                            )}
                            {camError && (
                              <p className="mt-2 text-[10px] leading-snug text-rose-500 max-w-[240px]">
                                {camError}
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    ) : hasRemoteVideo && rStream ? (
                      <RemoteVideo stream={rStream} />
                    ) : (
                      <div className="z-10 flex flex-col items-center text-center px-4">
                        <div
                          className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-semibold text-white"
                          style={{ backgroundColor: "#334155" }}
                        >
                          {p.initials}
                        </div>
                        <p className="mt-2.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                          {p.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                          <PulseDot size={6} color="#10b981" />{" "}
                          {p.camOn ? "Connecting video…" : "Connected live"}
                        </p>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
                      {pIsHost && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                          <Crown className="h-2.5 w-2.5" /> Host
                        </span>
                      )}
                      {p.handRaised && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                          <Hand className="h-2.5 w-2.5" /> Hand raised
                        </span>
                      )}
                      {isYou && speaking && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                          <AudioWaveform active={true} /> Speaking
                        </span>
                      )}
                    </div>

                    <span
                      className="absolute bottom-2.5 left-3 z-20 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium backdrop-blur-md"
                      style={{
                        backgroundColor: "rgba(15, 23, 42, 0.78)",
                        color: "#FFFFFF",
                      }}
                    >
                      {p.muted ? (
                        <MicOff className="h-2.5 w-2.5 text-rose-400" />
                      ) : (
                        <Mic className="h-2.5 w-2.5 text-emerald-400" />
                      )}
                      {isYou ? "You" : p.name.split(" ")[0]}
                    </span>
                  </div>
                );
              })}
            </div>

            {sharing && (
              <div
                className="mt-4 overflow-hidden rounded-xl border"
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

            {/* Incoming Live Screen Share from another participant */}
            {remoteScreen && (
              <div
                className="mt-4 overflow-hidden rounded-xl border"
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
                    {remoteScreen.name} is sharing their screen · Live only
                  </span>
                </div>
                <video
                  ref={remoteScreenVideoRef}
                  autoPlay
                  playsInline
                  className="aspect-video w-full object-contain bg-black"
                />
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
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
                  onClick={toggleLobbyLock}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer"
                  style={{
                    borderColor: roomLocked ? "var(--accent)" : "var(--border-default)",
                    color: roomLocked ? "var(--accent-text)" : "var(--text-primary)",
                  }}
                >
                  {roomLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {roomLocked ? "Lobby On" : "Open"}
                </button>
              )}
              <div className="inline-flex rounded-full border p-0.5 gap-0.5" style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-surface-elevated)" }}>
                {(["gallery", "spotlight", "focus"] as const).map((lay) => (
                  <button
                    key={lay}
                    type="button"
                    onClick={() => setRoomLayout(lay)}
                    className="rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize cursor-pointer"
                    style={{
                      backgroundColor: roomLayout === lay ? "var(--card-hover-glow)" : "transparent",
                      color: roomLayout === lay ? "var(--text-primary)" : "var(--text-muted)",
                    }}
                  >
                    {lay}
                  </button>
                ))}
              </div>
              <ConnectionHealthPill />
              <LiveCaptionsBar />
              <RoomReactions roomId={exchangeId} senderName={myName} />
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

            {!ended && (
              <div className="mt-4">
                <SessionTimerBar />
              </div>
            )}

            {ended && (
              <div
                className="mt-5 rounded-xl border p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  borderColor: "rgba(16, 185, 129, 0.35)",
                  backgroundColor: "rgba(16, 185, 129, 0.08)",
                }}
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    Session wrapped ({mm}:{ss}) · Log proof &amp; review
                  </p>
                  <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    All media streams were cleared immediately. Record your deliverable proof or submit your double-blind 5-axis review next.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href="/missions"
                    className="rounded-full border px-3 py-1.5 text-[11px] font-medium hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                  >
                    Attach Mission Proof
                  </Link>
                  <Link
                    href="/exchanges"
                    className="rounded-full px-3 py-1.5 text-[11px] font-semibold"
                    style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                  >
                    Leave 5-Axis Review
                  </Link>
                </div>
              </div>
            )}
          </div>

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
                      toast("Notes saved locally for this session.", "info");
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

        <aside className="lg:col-span-4 space-y-4">
          <div className="surface-card rounded-2xl p-4">
            <div
              className="mb-4 grid grid-cols-3 gap-1 rounded-xl border p-1"
              style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
            >
              <button
                type="button"
                onClick={() => setPanelTab("people")}
                className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium cursor-pointer"
                style={{
                  backgroundColor: panelTab === "people" ? "var(--bg-surface-elevated)" : "transparent",
                  color: panelTab === "people" ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                <Users className="h-3 w-3" /> ({admitted.length})
              </button>
              <button
                type="button"
                onClick={() => setPanelTab("chat")}
                className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium cursor-pointer"
                style={{
                  backgroundColor: panelTab === "chat" ? "var(--bg-surface-elevated)" : "transparent",
                  color: panelTab === "chat" ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                Chat
              </button>
              <button
                type="button"
                onClick={() => setPanelTab("checklist")}
                className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium cursor-pointer"
                style={{
                  backgroundColor: panelTab === "checklist" ? "var(--bg-surface-elevated)" : "transparent",
                  color: panelTab === "checklist" ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                <CheckCircle2 className="h-3 w-3" /> Agenda
              </button>
            </div>

            {panelTab === "chat" ? (
              <RoomChat roomId={exchangeId} userId={myId} userName={myName} />
            ) : panelTab === "people" ? (
              <div className="space-y-4">
                {isHost && admitted.length > 1 && (
                  <button
                    type="button"
                    onClick={() => muteMember("ALL")}
                    className="w-full rounded-xl border py-1.5 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                  >
                    Mute all participants
                  </button>
                )}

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
                              onClick={() => admitMember(w)}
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
                              onClick={() => removeOrDecline(w)}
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

                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
                    In meeting ({admitted.length})
                  </p>
                  {admitted.map((p) => {
                    const isYou = p.id === myId;
                    const pIsHost = p.id === hostId;
                    return (
                      <div
                        key={p.id}
                        className="rounded-xl border p-2.5 text-xs space-y-2"
                        style={{
                          borderColor: pIsHost ? "rgba(245,158,11,0.4)" : "var(--border-subtle)",
                          backgroundColor: "var(--bg-surface-elevated)",
                        }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                            style={{ backgroundColor: isYou ? "var(--accent)" : "#334155" }}
                          >
                            {p.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium flex items-center gap-1" style={{ color: "var(--text-primary)" }}>
                              {p.name}
                              {pIsHost && <Crown className="h-3 w-3 text-amber-500 shrink-0" />}
                            </p>
                            <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                              {pIsHost ? "Host" : isYou ? "You" : "Participant"} · {p.muted ? "Muted" : "Unmuted"}
                            </p>
                          </div>
                        </div>

                        {isHost && !isYou && (
                          <div
                            className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t"
                            style={{ borderColor: "var(--border-subtle)" }}
                          >
                            <button
                              type="button"
                              onClick={() => transferHost(p)}
                              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                            >
                              <Crown className="h-3 w-3 text-amber-500" /> Make Host
                            </button>
                            <button
                              type="button"
                              onClick={() => (p.muted ? unmuteMember(p.id) : muteMember(p.id))}
                              className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                              style={{
                                borderColor: p.muted ? "var(--accent)" : "var(--border-default)",
                                color: p.muted ? "var(--accent-text)" : "var(--text-secondary)",
                              }}
                            >
                              {p.muted ? (
                                <>
                                  <Mic className="h-3 w-3" /> Unmute
                                </>
                              ) : (
                                <>
                                  <MicOff className="h-3 w-3" /> Mute
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeOrDecline(p)}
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
              {isHost ? "You are the Host" : `Host: ${hostMember?.name ?? "Room creator"}`}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {isHost
                ? "Video streams peer-to-peer with zero recording. Mute/Unmute, remove, lock the lobby, or pass the Host crown anytime."
                : "Video streams peer-to-peer with zero recording. Only the current Host can manage participants."}
            </p>
          </div>
        </aside>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={roomUrl}
        title="Invite people to this meeting"
        subtitle="Share this room link. Anyone who opens it shows up live right here with peer-to-peer video."
        shareText="Join my live KINORA session room:"
      />
    </AppShell>
  );
}
