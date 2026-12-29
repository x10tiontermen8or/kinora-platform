"use client";

import React, { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { playUiSound } from "@/lib/ui-sound";

/** Audible subtle micro-sound toggle wired to synthesized Web Audio cues. */
export function SoundToggle() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(localStorage.getItem("kinora-sfx") === "on");
  }, []);

  useEffect(() => {
    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("button, a")) {
        playUiSound(target.closest("[role='tab']") ? "tick" : "tap");
      }
    };
    document.addEventListener("click", onGlobalClick, true);
    return () => document.removeEventListener("click", onGlobalClick, true);
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem("kinora-sfx", next ? "on" : "off");
    if (next) playUiSound("chime");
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
