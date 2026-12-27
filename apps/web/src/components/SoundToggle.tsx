"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playClickSound(freqStart = 580, freqEnd = 780) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  } catch {
    // Ignore autoplay errors silently
  }
}

/** Audible subtle micro-sound toggle wired to global button/link clicks. */
export function SoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("kinora-sfx") === "on";
    setEnabled(saved);
    enabledRef.current = saved;
  }, []);

  useEffect(() => {
    const onGlobalClick = (e: MouseEvent) => {
      if (!enabledRef.current) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("button, a")) {
        playClickSound(520, 700);
      }
    };
    document.addEventListener("click", onGlobalClick, true);
    return () => document.removeEventListener("click", onGlobalClick, true);
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    enabledRef.current = next;
    localStorage.setItem("kinora-sfx", next ? "on" : "off");
    if (next) {
      playClickSound(640, 960);
    }
  };

  return (
    <button
      onClick={toggle}
      title={enabled ? "Mute subtle UI sound" : "Enable subtle UI sound"}
      aria-label={enabled ? "Mute subtle UI sound" : "Enable subtle UI sound"}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer shrink-0"
      style={{
        borderColor: enabled ? "var(--accent)" : "var(--border-default)",
        backgroundColor: "var(--bg-surface-elevated)",
        color: enabled ? "var(--accent)" : "var(--text-primary)",
      }}
    >
      {enabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
    </button>
  );
}
