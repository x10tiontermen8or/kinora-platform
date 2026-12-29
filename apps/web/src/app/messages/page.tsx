"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Database, Lock, Send, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { EASE_LUXURY } from "@/components/MotionPrimitives";
import { QuickReplyBar } from "@/components/QuickReplyBar";
import { TypingWave } from "@/components/TypingWave";
import { createClient } from "@/lib/supabase/client";

interface Thread {
  id: string;
  name: string;
  initials: string;
  subtitle: string;
  kind: "DIRECT" | "EXCHANGE" | "MISSION";
  gradient: string;
  timeLabel: string;
  unread?: number;
}

interface ChatMessage {
  id: string;
  threadId: string;
  sender: "ME" | "OTHER";
  content: string;
  time: string;
}

const SAMPLE_THREADS: Thread[] = [
  {
    id: "th-1",
    name: "Ananya Verma",
    initials: "AV",
    subtitle: "Arduino ↔ UI/UX Design Systems",
    kind: "EXCHANGE",
    gradient: "from-fuchsia-500 to-violet-500",
    timeLabel: "2m",
    unread: 1,
  },
  {
    id: "th-2",
    name: "Launch Site Mission",
    initials: "LM",
    subtitle: "4 contributors · Kanban sync",
    kind: "MISSION",
    gradient: "from-violet-500 to-sky-400",
    timeLabel: "18m",
  },
  {
    id: "th-3",
    name: "Kabir Rao",
    initials: "KR",
    subtitle: "3D CAD enclosure & PCB review",
    kind: "DIRECT",
    gradient: "from-amber-400 to-rose-500",
    timeLabel: "3h",
  },
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m-1",
    threadId: "th-1",
    sender: "OTHER",
    content: "Hey Gaurav! Loved the ESP32 wiring notes. Ready for Thursday 7:30 PM?",
    time: "7:14 PM",
  },
  {
    id: "m-2",
    threadId: "th-1",
    sender: "ME",
    content: "Yes! I'll walk through sensor calibration first, then we can jump into Figma tokens.",
    time: "7:16 PM",
  },
  {
    id: "m-3",
    threadId: "th-1",
    sender: "OTHER",
    content: "Perfect — I also prepared a clean dark component sheet for your mobile preview.",
    time: "7:18 PM",
  },
  {
    id: "m-4",
    threadId: "th-2",
    sender: "OTHER",
    content: "Meera moved the hero visualizer animation to Review. Looks super smooth!",
    time: "5:42 PM",
  },
  {
    id: "m-5",
    threadId: "th-3",
    sender: "OTHER",
    content: "Uploaded the KiCad clearance tweaks — mind confirming once you check?",
    time: "3:10 PM",
  },
];

const FILTERS = ["ALL", "DIRECT", "EXCHANGE", "MISSION"] as const;
type Filter = (typeof FILTERS)[number];
const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export default function MessagesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [threads, setThreads] = useState<Thread[]>(SAMPLE_THREADS);
  const [activeId, setActiveId] = useState<string>(SAMPLE_THREADS[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [reactions, setReactions] = useState<Record<string, Record<string, number>>>({});
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [liveMode, setLiveMode] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const presenceRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);

  // Load real Supabase conversations when signed in
  useEffect(() => {
    if (!supabase || !user) {
      setLiveMode(false);
      setThreads(SAMPLE_THREADS);
      return;
    }

    supabase
      .from("conversation_members")
      .select("conversation_id, conversations(id, conversation_type, created_at)")
      .eq("user_id", user.id)
      .then(({ data }) => {
        if (data && data.length > 0) {
          type ConvShape = { id: string; conversation_type: Thread["kind"]; created_at: string };
          const liveThreads: Thread[] = (data as Array<{
            conversation_id: string;
            conversations: ConvShape | ConvShape[] | null;
          }>)
            .map((r) => (Array.isArray(r.conversations) ? r.conversations[0] : r.conversations))
            .filter((c): c is ConvShape => Boolean(c))
            .map((conv, i) => ({
              id: conv.id,
              name: `${conv.conversation_type} Chat ${i + 1}`,
              initials: conv.conversation_type.slice(0, 2),
              subtitle: "Live Supabase Realtime thread",
              kind: conv.conversation_type,
              gradient: "from-violet-500 to-sky-400",
              timeLabel: "Live",
            }));
          if (liveThreads.length > 0) {
            setLiveMode(true);
            setThreads([...liveThreads, ...SAMPLE_THREADS]);
            setActiveId(liveThreads[0].id);
          }
        }
      });
  }, [supabase, user]);

  // Subscribe to real-time messages for active UUID conversation
  useEffect(() => {
    if (!supabase || !user || !isUuid(activeId)) return;

    supabase
      .from("messages")
      .select("id, conversation_id, sender_id, content, created_at")
      .eq("conversation_id", activeId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data) {
          const mapped: ChatMessage[] = data.map((m) => ({
            id: m.id,
            threadId: m.conversation_id,
            sender: m.sender_id === user.id ? "ME" : "OTHER",
            content: m.content,
            time: new Date(m.created_at).toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
            }),
          }));
          setMessages((prev) => [...prev.filter((x) => x.threadId !== activeId), ...mapped]);
        }
      });

    // Update read receipt on active thread
    void supabase
      .from("conversation_members")
      .update({ last_read_at: new Date().toISOString() })
      .eq("conversation_id", activeId)
      .eq("user_id", user.id);

    const channel = supabase
      .channel(`chat-${activeId}`)
      .on("broadcast", { event: "typing" }, (evt) => {
        const who = (evt.payload as { name?: string; userId?: string }) ?? {};
        if (who.userId && who.userId !== user.id) {
          setTypingUser(who.name ?? "Partner");
          window.setTimeout(() => setTypingUser(null), 2200);
        }
      })
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeId}`,
        },
        (payload) => {
          const m = payload.new as {
            id: string;
            conversation_id: string;
            sender_id: string;
            content: string;
            created_at: string;
          };
          setMessages((prev) => {
            if (prev.some((x) => x.id === m.id)) return prev;
            return [
              ...prev,
              {
                id: m.id,
                threadId: m.conversation_id,
                sender: m.sender_id === user.id ? "ME" : "OTHER",
                content: m.content,
                time: new Date(m.created_at).toLocaleTimeString([], {
                  hour: "numeric",
                  minute: "2-digit",
                }),
              },
            ];
          });
        },
      )
      .subscribe();
    presenceRef.current = channel;

    return () => {
      presenceRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [supabase, user, activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeId, messages.length]);

  const visibleThreads = threads.filter((t) => filter === "ALL" || t.kind === filter);
  const activeThread = threads.find((t) => t.id === activeId) ?? threads[0];
  const threadMessages = messages.filter((m) => m.threadId === activeThread.id);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;
    setDraft("");

    if (isUuid(activeThread.id) && supabase && user) {
      await supabase.from("messages").insert({
        conversation_id: activeThread.id,
        sender_id: user.id,
        content,
      });
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `local-${Date.now()}`,
        threadId: activeThread.id,
        sender: "ME",
        content,
        time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      },
    ]);
  };

  return (
    <AppShell
      eyebrow="Messaging"
      title="Keep every swap & mission aligned."
      subtitle="Protected by conversation-member RLS and powered by Supabase Realtime."
      action={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-500">
          {liveMode ? <Database className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          {liveMode ? "Realtime active" : "Member-only RLS ready"}
        </span>
      }
    >
      <div className="surface-card grid min-h-[540px] grid-cols-1 overflow-hidden rounded-3xl md:grid-cols-12">
        {/* Left pane: conversation list */}
        <aside
          className="border-b md:col-span-4 md:border-b-0 md:border-r flex flex-col"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div
            className="flex flex-wrap gap-1 border-b p-3"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="relative rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                  style={{ color: active ? "#FFFFFF" : "var(--text-secondary)" }}
                >
                  {active && (
                    <motion.span
                      layoutId="msg-filter-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                  )}
                  <span className="relative z-10 capitalize">{f.toLowerCase()}</span>
                </button>
              );
            })}
          </div>

          <div className="divide-y overflow-y-auto flex-1" style={{ borderColor: "var(--border-subtle)" }}>
            {visibleThreads.map((t) => {
              const active = t.id === activeThread.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveId(t.id)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{
                    backgroundColor: active ? "var(--accent-glow)" : "transparent",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${t.gradient} text-xs font-semibold text-white`}
                  >
                    {t.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{t.name}</p>
                      <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{t.timeLabel}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px]" style={{ color: "var(--text-secondary)" }}>{t.subtitle}</p>
                  </div>
                  {t.unread && !active && (
                    <span
                      className="flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      {t.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right pane: chat window */}
        <section className="flex min-h-0 flex-col md:col-span-8">
          <div
            className="flex shrink-0 items-center justify-between border-b px-5 py-4"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${activeThread.gradient} text-xs font-semibold text-white`}
              >
                {activeThread.initials}
              </div>
              <div>
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{activeThread.name}</h2>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{activeThread.subtitle}</p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Encrypted in transit
            </span>
          </div>

          {/* Pinned context bar */}
          <div
            className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-5 py-2 text-[11px]"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface-elevated)",
              color: "var(--text-secondary)",
            }}
          >
            <span>
              <strong style={{ color: "var(--text-primary)" }}>{activeThread.kind}</strong> · Thu 7:30 PM ·{" "}
              <span className="text-emerald-500 font-medium">Escrow protected</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDraft("Could we shift our session to Sat 4:00 PM?")}
                className="rounded-full border px-2.5 py-0.5 text-[10px] hover:border-[var(--accent)] cursor-pointer"
                style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
              >
                Propose new slot
              </button>
              <a
                href="/exchanges"
                className="rounded-full border px-2.5 py-0.5 text-[10px] font-medium"
                style={{
                  borderColor: "var(--accent)",
                  backgroundColor: "var(--accent-glow)",
                  color: "var(--accent-text)",
                }}
              >
                Mark complete
              </a>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[380px]">
            <AnimatePresence initial={false}>
              {threadMessages
                .filter((m) => !searchTerm.trim() || m.content.toLowerCase().includes(searchTerm.trim().toLowerCase()))
                .map((msg) => {
                const mine = msg.sender === "ME";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25, ease: EASE_LUXURY }}
                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        mine ? "text-white rounded-br-md" : "border rounded-bl-md"
                      }`}
                      style={
                        mine
                          ? { backgroundColor: "var(--accent)" }
                          : {
                              borderColor: "var(--border-default)",
                              backgroundColor: "var(--bg-surface-elevated)",
                              color: "var(--text-primary)",
                            }
                      }
                    >
                      <p>{msg.content}</p>
                      <p
                        className={`mt-1 text-[10px] ${mine ? "text-white/80 text-right" : ""}`}
                        style={mine ? undefined : { color: "var(--text-muted)" }}
                      >
                        {msg.time}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div className="pt-1">
              <TypingWave name={typingUser ?? activeThread.name.split(" ")[0]} />
            </div>
            <div ref={bottomRef} />
          </div>

          <div className="border-t px-4 pt-2.5 space-y-2" style={{ borderColor: "var(--border-subtle)" }}>
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search in thread..."
                className="w-44 rounded-full border px-3 py-1 text-[11px] outline-none"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              {["👍", "🔥", "❤️"].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={async () => {
                    const last = threadMessages[threadMessages.length - 1];
                    if (!last) return;
                    setReactions((prev) => ({
                      ...prev,
                      [last.id]: { ...(prev[last.id] ?? {}), [emoji]: ((prev[last.id] ?? {})[emoji] ?? 0) + 1 },
                    }));
                    if (supabase && user && isUuid(last.id)) {
                      await supabase
                        .from("message_reactions")
                        .upsert({ message_id: last.id, user_id: user.id, emoji }, { onConflict: "message_id,user_id,emoji" });
                    }
                  }}
                  className="rounded-full border px-2 py-0.5 text-[11px] cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
                  title={`React ${emoji} to latest message`}
                >
                  {emoji}
                  {threadMessages.length > 0 && (reactions[threadMessages[threadMessages.length - 1].id]?.[emoji] ?? 0) > 0
                    ? ` ${reactions[threadMessages[threadMessages.length - 1].id]?.[emoji]}`
                    : ""}
                </button>
              ))}
            </div>
            <QuickReplyBar draft={draft} onInsert={(text) => setDraft(text)} />
          </div>
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 px-4 pb-4"
          >
            <input
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (presenceRef.current && user) {
                  void presenceRef.current.send({
                    type: "broadcast",
                    event: "typing",
                    payload: { userId: user.id, name: user.email?.split("@")[0] ?? "Builder" },
                  });
                }
              }}
              placeholder={`Message ${activeThread.name}...`}
              className="flex-1 rounded-full border px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
              style={{
                borderColor: "var(--border-default)",
                backgroundColor: "var(--bg-input)",
                color: "var(--text-primary)",
              }}
            />
            <button
              type="submit"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:opacity-90 transition-opacity cursor-pointer"
              style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
