"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

const PRESETS = [
  { id: "focus", label: "Focus", seconds: 25 * 60 },
  { id: "sprint", label: "Sprint", seconds: 10 * 60 },
  { id: "wrap", label: "Wrap", seconds: 5 * 60 },
] as const;

/** Strictly in-memory session focus timer for paired teaching blocks. */
export function SessionTimerBar() {
  const [presetId, setPresetId] = useState<(typeof PRESETS)[number]["id"]>("focus");
  const [remaining, setRemaining] = useState<number>(PRESETS[0].seconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  const total = PRESETS.find((p) => p.id === presetId)?.seconds ?? PRESETS[0].seconds;

  const playChime = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = audioRef.current ?? new Ctx();
      audioRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } catch {
      // Ignore audio permission or autoplay errors.
    }
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          playChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    return () => {
      audioRef.current?.close().catch(() => {});
      audioRef.current = null;
    };
  }, []);

  const selectPreset = (preset: (typeof PRESETS)[number]) => {
    setRunning(false);
    setFinished(false);
    setPresetId(preset.id);
    setRemaining(preset.seconds);
  };

  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");
  const pct = Math.round(((total - remaining) / Math.max(1, total)) * 100);

  return (
    <div
      className="flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: finished ? "var(--accent)" : "var(--border-subtle)",
      }}
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
        <Timer className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
        <span className="tabular-nums">{mins}:{secs}</span>
      </div>

      <div className="hidden h-1.5 w-16 overflow-hidden rounded-full sm:block" style={{ backgroundColor: "var(--bg-surface-elevated)" }}>
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: "var(--accent)" }}
        />
      </div>

      <div className="flex items-center gap-1">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p)}
            className="rounded-full px-2 py-0.5 text-[10px] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: presetId === p.id ? "var(--accent-soft)" : "transparent",
              color: presetId === p.id ? "var(--accent)" : "var(--text-muted)",
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            if (remaining === 0) setRemaining(total);
            setFinished(false);
            setRunning((r) => !r);
          }}
          className="inline-flex h-6 w-6 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
          aria-label={running ? "Pause timer" : "Start timer"}
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setFinished(false);
            setRemaining(total);
          }}
          className="inline-flex h-6 w-6 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
          aria-label="Reset timer"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
