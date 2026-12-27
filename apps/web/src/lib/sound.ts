/**
 * #8 Tactile Micro-Sound Engine
 * Lightweight Web Audio synthesizer for subtle UI feedback chimes.
 * Respects user mute preference stored in localStorage (`kinora-sound`).
 */
export type SoundKind = "click" | "proposal" | "verified" | "complete" | "error";

let sharedCtx: AudioContext | null = null;

function isMuted(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem("kinora-sound") === "off";
  } catch {
    return false;
  }
}

export function playKinoraSound(kind: SoundKind) {
  if (isMuted() || typeof window === "undefined") return;
  try {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!sharedCtx) sharedCtx = new AudioCtor();
    const ctx = sharedCtx;
    if (ctx.state === "suspended") void ctx.resume();

    const now = ctx.currentTime;
    const playTone = (freq: number, delay: number, duration: number, gainPeak = 0.045) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "error" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + delay + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    if (kind === "click") playTone(520, 0, 0.06, 0.025);
    else if (kind === "proposal") {
      playTone(440, 0, 0.08);
      playTone(554.37, 0.07, 0.12);
    } else if (kind === "verified") {
      playTone(523.25, 0, 0.09);
      playTone(659.25, 0.06, 0.14);
    } else if (kind === "complete") {
      playTone(523.25, 0, 0.1);
      playTone(659.25, 0.08, 0.12);
      playTone(783.99, 0.16, 0.2);
    } else if (kind === "error") {
      playTone(220, 0, 0.12, 0.04);
      playTone(185, 0.1, 0.16, 0.035);
    }
  } catch {
    // Ignore audio errors on restricted environments
  }
}
