"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MousePointer2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface RemoteCursor {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  updatedAt: number;
}

const COLORS = ["#FF6600", "#8B5CF6", "#10B981", "#0EA5E9", "#EC4899"];

/**
 * #4 Live Multiplayer Presence Cursors
 * Broadcasts collaborator cursors via Supabase Realtime inside a session room.
 */
export function RoomPresenceCursors({
  roomId,
  userName,
}: {
  roomId: string;
  userName: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [cursors, setCursors] = useState<Record<string, RemoteCursor>>({});

  useEffect(() => {
    if (!supabase) return;
    const myId = `${Math.random().toString(36).slice(2, 9)}`;
    const myColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    const channel = supabase.channel(`room-cursors:${roomId}`, {
      config: { broadcast: { self: false } },
    });

    channel
      .on("broadcast", { event: "cursor" }, ({ payload }) => {
        if (!payload?.id) return;
        setCursors((prev) => ({
          ...prev,
          [payload.id]: { ...(payload as RemoteCursor), updatedAt: Date.now() },
        }));
      })
      .subscribe();

    let lastSent = 0;
    const onMove = (e: PointerEvent) => {
      const now = Date.now();
      if (now - lastSent < 45) return;
      lastSent = now;
      void channel.send({
        type: "broadcast",
        event: "cursor",
        payload: {
          id: myId,
          name: userName,
          color: myColor,
          x: e.clientX / window.innerWidth,
          y: e.clientY / window.innerHeight,
        },
      });
    };

    const cleanup = setInterval(() => {
      const cutoff = Date.now() - 5000;
      setCursors((prev) => {
        const next: Record<string, RemoteCursor> = {};
        for (const [k, v] of Object.entries(prev)) {
          if (v.updatedAt > cutoff) next[k] = v;
        }
        return next;
      });
    }, 2500);

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      clearInterval(cleanup);
      window.removeEventListener("pointermove", onMove);
      void supabase.removeChannel(channel);
    };
  }, [supabase, roomId, userName]);

  const active = Object.values(cursors);
  if (active.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {active.map((c) => (
        <div
          key={c.id}
          className="absolute flex items-center gap-1 transition-transform duration-75"
          style={{
            transform: `translate3d(${c.x * 100}vw, ${c.y * 100}vh, 0)`,
          }}
        >
          <MousePointer2 className="h-4 w-4" style={{ color: c.color, fill: c.color }} />
          <span
            className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: c.color }}
          >
            {c.name}
          </span>
        </div>
      ))}
    </div>
  );
}
