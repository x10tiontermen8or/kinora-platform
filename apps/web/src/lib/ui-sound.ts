"use client";

export type UiSoundKind = "tap" | "tick" | "chime" | "chord";

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (localStorage.getItem("kinora-sfx") !== "on") return null;
  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** Synthesizes ultra-subtle zero-asset Web Audio cues when user enables sound feedback. */
export function playUiSound(kind: UiSoundKind) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes =
      kind === "chord"
        ? [523.25, 659.25, 783.99]
        : kind === "chime"
          ? [659.25, 987.77]
          : kind === "tick"
            ? [880]
            : [480];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "tap" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      gain.gain.setValueAtTime(kind === "tick" ? 0.035 : 0.055, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + (kind === "chord" ? 0.45 : 0.09));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + (kind === "chord" ? 0.48 : 0.1));
    });
  } catch {
    // Ignore autoplay restrictions.
  }
}
