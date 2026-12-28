"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Eraser, PenTool, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const COLORS = ["#FF6600", "#10B981", "#0EA5E9", "#8B5CF6", "#F43F5E"];

/**
 * #2 Real-Time Collaborative Whiteboard
 * DPR-scaled Canvas 2D synced live across session room participants via Supabase Realtime Broadcast.
 * Strictly ephemeral in memory — never recorded or persisted.
 */
export function LiveWhiteboard({ roomId }: { roomId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);

  const [color, setColor] = useState(COLORS[0]);
  const [erasing, setErasing] = useState(false);

  const drawSegment = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    strokeColor: string,
    isErase: boolean,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = isErase ? 18 : 2.6;
    ctx.globalCompositeOperation = isErase ? "destination-out" : "source-over";
    ctx.strokeStyle = strokeColor;
    ctx.beginPath();
    ctx.moveTo(x1 * rect.width, y1 * rect.height);
    ctx.lineTo(x2 * rect.width, y2 * rect.height);
    ctx.stroke();
    ctx.restore();
  };

  const clearCanvas = (broadcast = true) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (broadcast && channelRef.current) {
      void channelRef.current.send({ type: "broadcast", event: "clear", payload: {} });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const ch = supabase.channel(`room-board:${roomId}`, {
      config: { broadcast: { self: false } },
    });
    ch.on("broadcast", { event: "stroke" }, ({ payload }) => {
      if (!payload) return;
      drawSegment(payload.x1, payload.y1, payload.x2, payload.y2, payload.color, payload.erasing);
    })
      .on("broadcast", { event: "clear" }, () => clearCanvas(false))
      .subscribe();
    channelRef.current = ch;
    return () => {
      void supabase.removeChannel(ch);
      channelRef.current = null;
    };
  }, [supabase, roomId]);

  const toNorm = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                setErasing(false);
              }}
              className="h-5 w-5 rounded-full cursor-pointer transition-transform"
              style={{
                backgroundColor: c,
                outline: !erasing && color === c ? "2px solid var(--text-primary)" : "none",
                outlineOffset: "2px",
              }}
              aria-label={`Color ${c}`}
            />
          ))}
          <button
            type="button"
            onClick={() => setErasing((v) => !v)}
            className="ml-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer"
            style={{
              borderColor: erasing ? "var(--accent)" : "var(--border-subtle)",
              color: erasing ? "var(--accent-text)" : "var(--text-secondary)",
            }}
          >
            <Eraser className="h-3 w-3" /> Erase
          </button>
        </div>
        <button
          type="button"
          onClick={() => clearCanvas(true)}
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
        >
          <Trash2 className="h-3 w-3" /> Clear board
        </button>
      </div>

      <div
        className="relative h-64 w-full overflow-hidden rounded-xl border"
        style={{
          borderColor: "var(--border-default)",
          backgroundColor: "var(--bg-input)",
        }}
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full touch-none cursor-crosshair"
          onPointerDown={(e) => {
            drawingRef.current = true;
            lastRef.current = toNorm(e);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current || !lastRef.current) return;
            const next = toNorm(e);
            drawSegment(lastRef.current.x, lastRef.current.y, next.x, next.y, color, erasing);
            if (channelRef.current) {
              void channelRef.current.send({
                type: "broadcast",
                event: "stroke",
                payload: {
                  x1: lastRef.current.x,
                  y1: lastRef.current.y,
                  x2: next.x,
                  y2: next.y,
                  color,
                  erasing,
                },
              });
            }
            lastRef.current = next;
          }}
          onPointerUp={() => {
            drawingRef.current = false;
            lastRef.current = null;
          }}
        />
        <span
          className="pointer-events-none absolute bottom-2 right-2.5 flex items-center gap-1 text-[10px]"
          style={{ color: "var(--text-muted)" }}
        >
          <PenTool className="h-3 w-3" /> Live collaborative canvas
        </span>
      </div>
    </div>
  );
}
