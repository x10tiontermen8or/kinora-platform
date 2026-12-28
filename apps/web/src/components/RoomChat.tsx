"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  sentAt: string;
}

/**
 * Live Ephemeral Meeting Chat
 * Broadcasts instant text messages between room participants via Supabase Realtime.
 * Strictly live-only — never recorded or persisted after the call ends.
 */
export function RoomChat({
  roomId,
  userId,
  userName,
}: {
  roomId: string;
  userId: string;
  userName: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!supabase) return;
    const ch = supabase.channel(`room-chat:${roomId}`, {
      config: { broadcast: { self: false } },
    });
    ch.on("broadcast", { event: "msg" }, ({ payload }) => {
      if (!payload?.text) return;
      setMessages((prev) => [...prev, payload as ChatMessage]);
    }).subscribe();
    channelRef.current = ch;
    return () => {
      void supabase.removeChannel(ch);
      channelRef.current = null;
    };
  }, [supabase, roomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const msg: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: userId,
      senderName: userName,
      text,
      sentAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, msg]);
    void channelRef.current?.send({
      type: "broadcast",
      event: "msg",
      payload: msg,
    });
    setDraft("");
  };

  return (
    <div className="flex h-72 flex-col justify-between gap-2">
      <div
        className="flex-1 overflow-y-auto rounded-xl border p-3 space-y-2"
        style={{
          borderColor: "var(--border-subtle)",
          backgroundColor: "var(--bg-input)",
        }}
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageSquare className="h-5 w-5 mb-1.5" style={{ color: "var(--text-muted)" }} />
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Live meeting chat — clears automatically when you leave.
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const mine = m.senderId === userId;
            return (
              <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
                <span className="text-[9px] mb-0.5" style={{ color: "var(--text-muted)" }}>
                  {mine ? "You" : m.senderName} · {m.sentAt}
                </span>
                <div
                  className="max-w-[85%] rounded-2xl px-3 py-1.5 text-xs"
                  style={{
                    backgroundColor: mine ? "var(--accent)" : "var(--bg-surface-elevated)",
                    color: mine ? "#FFFFFF" : "var(--text-primary)",
                    border: mine ? "none" : "1px solid var(--border-subtle)",
                  }}
                >
                  {m.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message everyone in this call..."
          className="flex-1 min-w-0 rounded-full border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
          style={{
            borderColor: "var(--border-default)",
            backgroundColor: "var(--bg-input)",
            color: "var(--text-primary)",
          }}
        />
        <button
          type="submit"
          aria-label="Send message"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full cursor-pointer hover:opacity-90"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
