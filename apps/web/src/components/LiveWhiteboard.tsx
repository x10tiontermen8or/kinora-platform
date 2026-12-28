"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Eraser, PenTool, Redo2, Trash2, Undo2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./ToastProvider";

const COLORS = ["#FF6600", "#10B981", "#0EA5E9", "#8B5CF6", "#F43F5E"];

/**
 * #2 Collaborative Whiteboard v2
 * DPR-scaled Canvas 2D with Undo / Redo history snapshots, Color picker, Eraser,
 * Export PNG, and real-time Supabase Broadcast sync (strictly ephemeral — never stored).
 */
export function LiveWhiteboard({ roomId }: { roomId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const redoRef = useRef<ImageData[]>([]);

  const [color, setColor] = useState(COLORS[0]);
  const [erasing, setErasing] = useState(false);
  const [brushSize, setBrushSize] = useState(2.6);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [stickies, setStickies] = useState<Array<{ id: string; text: string; x: number; y: number }>>([]);

  const addSticky = () => {
    const label = window.prompt("Quick sticky note text:", "Key idea...");
    if (!label || !label.trim()) return;
    setStickies((prev) => [
      ...prev.slice(-5),
      { id: `${Date.now()}`, text: label.trim().slice(0, 60), x: 14 + (prev.length * 10) % 52, y: 14 + (prev.length * 12) % 44 },
    ]);
  };

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || canvas.width === 0 || canvas.height === 0) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 25) historyRef.current.shift();
    redoRef.current = [];
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(false);
  };

  const undo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || historyRef.current.length === 0) return;
    redoRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    const prev = historyRef.current.pop();
    if (prev) ctx.putImageData(prev, 0, 0);
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(redoRef.current.length > 0);
  };

  const redo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || redoRef.current.length === 0) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    const next = redoRef.current.pop();
    if (next) ctx.putImageData(next, 0, 0);
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(redoRef.current.length > 0);
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `kinora-whiteboard-${roomId.slice(0, 8)}.png`;
    a.click();
    toast("Whiteboard snapshot downloaded as PNG!", "success");
  };

  const drawSegment = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    strokeColor: string,
    isErase: boolean,
    size = 2.6,
  ) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = isErase ? 20 : size;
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
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    pushSnapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (broadcast && channelRef.current) {
      void channelRef.current.send({ type: "broadcast", event: "clear", payload: {} });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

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
      drawSegment(
        payload.x1,
        payload.y1,
        payload.x2,
        payload.y2,
        payload.color,
        payload.erasing,
        payload.size ?? 2.6,
      );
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
        <div className="flex flex-wrap items-center gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                setErasing(false);
              }}
              className="h-5 w-5 rounded-full cursor-pointer"
              style={{
                backgroundColor: c,
                outline: !erasing && color === c ? "2px solid var(--text-primary)" : "none",
                outlineOffset: "2px",
              }}
              aria-label={`Color ${c}`}
            />
          ))}
          <select
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="ml-1 rounded-full border px-2 py-0.5 text-[10px] outline-none"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface-elevated)",
              color: "var(--text-primary)",
            }}
            aria-label="Brush size"
          >
            <option value={2}>Fine</option>
            <option value={2.6}>Normal</option>
            <option value={6}>Marker</option>
          </select>
          <button
            type="button"
            onClick={() => setErasing((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer"
            style={{
              borderColor: erasing ? "var(--accent)" : "var(--border-subtle)",
              color: erasing ? "var(--accent-text)" : "var(--text-secondary)",
            }}
          >
            <Eraser className="h-3 w-3" /> Erase
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Undo"
            aria-label="Undo"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border cursor-pointer disabled:opacity-40 hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
          >
            <Undo2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border cursor-pointer disabled:opacity-40 hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
          >
            <Redo2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={addSticky}
            title="Add sticky note"
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
          >
            + Note
          </button>
          <select
            aria-label="Whiteboard zoom"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="rounded-full border px-2 py-1 text-[10px] font-medium cursor-pointer"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
          >
            <option value={0.75}>75%</option>
            <option value={1}>100%</option>
            <option value={1.25}>125%</option>
            <option value={1.5}>150%</option>
          </select>
          <button
            type="button"
            onClick={exportPng}
            title="Export whiteboard PNG"
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
          >
            <Download className="h-3 w-3" /> PNG
          </button>
          <button
            type="button"
            onClick={() => clearCanvas(true)}
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
          >
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        </div>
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
          className="h-full w-full touch-none cursor-crosshair transition-transform duration-150"
          style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
          onPointerDown={(e) => {
            pushSnapshot();
            drawingRef.current = true;
            lastRef.current = toNorm(e);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current || !lastRef.current) return;
            const next = toNorm(e);
            drawSegment(
              lastRef.current.x,
              lastRef.current.y,
              next.x,
              next.y,
              color,
              erasing,
              brushSize,
            );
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
                  size: brushSize,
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
        {stickies.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStickies((prev) => prev.filter((x) => x.id !== s.id))}
            title="Click to remove sticky note"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            className="absolute max-w-[140px] rounded-lg border border-amber-400/50 bg-amber-100 px-2.5 py-1.5 text-left text-[10px] font-medium text-amber-950 shadow-md cursor-pointer"
          >
            {s.text}
          </button>
        ))}
        {/* Mini zoom minimap badge (#2) */}
        <span
          className="pointer-events-none absolute top-2 right-2 rounded border px-1.5 py-0.5 text-[9px] font-mono"
          style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-header)", color: "var(--text-muted)" }}
        >
          {Math.round(zoom * 100)}%
        </span>
        <span
          className="pointer-events-none absolute bottom-2 right-2.5 flex items-center gap-1 text-[10px]"
          style={{ color: "var(--text-muted)" }}
        >
          <PenTool className="h-3 w-3" /> Live canvas · Undo/Redo + PNG export
        </span>
      </div>
    </div>
  );
}
