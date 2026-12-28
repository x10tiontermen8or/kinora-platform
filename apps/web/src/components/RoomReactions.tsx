"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

const EMOJIS = ["👍", "🔥", "💡", "👏", "🎉"] as const;

interface Burst {
  id: string;
  emoji: string;
  sender: string;
  leftPct: number;
}

/**
 * #16 Google Meet-style Live Room Reaction Bursts over Supabase Realtime Broadcast.
 * Strictly ephemeral — zero database storage.
 */
export function RoomReactions({ roomId, senderName }: { roomId: string; senderName: string }) {
  const supabase = useMemo(() => createClient(), []);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const spawn = useCallback((emoji: string, sender: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftPct = 18 + Math.round(Math.random() * 64);
    setBursts((prev) => [...prev.slice(-8), { id, emoji, sender, leftPct }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 2100);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const ch = supabase.channel(`room-reactions:${roomId}`, {
      config: { broadcast: { self: false } },
    });
    ch.on("broadcast", { event: "reaction" }, ({ payload }) => {
      if (payload?.emoji) spawn(String(payload.emoji), String(payload.sender ?? "Guest"));
    }).subscribe();
    channelRef.current = ch;
    return () => {
      void supabase.removeChannel(ch);
      channelRef.current = null;
    };
  }, [supabase, roomId, spawn]);

  const send = (emoji: string) => {
    spawn(emoji, senderName);
    void channelRef.current?.send({
      type: "broadcast",
      event: "reaction",
      payload: { emoji, sender: senderName },
    });
  };

  return (
    <>
      {/* Floating burst layer */}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[85] h-56 overflow-hidden">
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 20, scale: 0.7 }}
              animate={{ opacity: [0, 1, 1, 0], y: -180, scale: [0.8, 1.25, 1.05, 0.9] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.9, ease: "easeOut" }}
              style={{ left: `${b.leftPct}%` }}
              className="absolute bottom-0 flex flex-col items-center"
            >
              <span className="text-3xl drop-shadow">{b.emoji}</span>
              <span
                className="mt-0.5 rounded-full px-2 py-0.5 text-[9px] font-semibold"
                style={{ backgroundColor: "var(--bg-header)", color: "var(--text-primary)" }}
              >
                {b.sender.split(" ")[0]}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Compact reaction trigger pills */}
      <div className="inline-flex items-center gap-0.5 rounded-full border p-0.5" style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-surface-elevated)" }}>
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => send(emoji)}
            aria-label={`React ${emoji}`}
            className="h-7 w-7 rounded-full text-sm transition-transform hover:scale-125 hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            {emoji}
          </button>
        ))}
      </div>
    </>
  );
}
