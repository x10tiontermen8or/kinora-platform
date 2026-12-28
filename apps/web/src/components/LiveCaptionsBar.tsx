"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Captions, CaptionsOff } from "lucide-react";

interface SpeechRecLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

/**
 * Opt-in live closed captions powered by browser SpeechRecognition.
 * Strictly ephemeral in React memory — nothing is saved or uploaded.
 */
export function LiveCaptionsBar() {
  const [supported, setSupported] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [caption, setCaption] = useState("");
  const recRef = useRef<SpeechRecLike | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setSupported(false);
    }
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // Ignore stop errors on unmount.
      }
      recRef.current = null;
      setCaption("");
    };
  }, []);

  const toggle = () => {
    if (enabled) {
      try {
        recRef.current?.stop();
      } catch {
        // Ignore
      }
      recRef.current = null;
      setEnabled(false);
      setCaption("");
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }

    try {
      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-IN";
      rec.onresult = (event) => {
        const len = event.results.length;
        const latest = len > 0 ? event.results[len - 1][0].transcript : "";
        setCaption(latest.slice(-140));
      };
      rec.onerror = () => {
        setEnabled(false);
        setCaption("");
      };
      rec.onend = () => {
        setEnabled(false);
        setCaption("");
      };
      rec.start();
      recRef.current = rec;
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={toggle}
        disabled={!supported}
        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors disabled:opacity-50 hover:bg-[var(--bg-hover)]"
        style={{
          backgroundColor: enabled ? "var(--accent-soft)" : "var(--bg-surface)",
          borderColor: enabled ? "var(--accent)" : "var(--border-subtle)",
          color: enabled ? "var(--accent)" : "var(--text-secondary)",
        }}
        title={
          supported
            ? "Toggle ephemeral live captions (never recorded or stored)"
            : "Live captions require Chromium or Safari SpeechRecognition"
        }
      >
        {enabled ? <Captions className="h-3.5 w-3.5" /> : <CaptionsOff className="h-3.5 w-3.5" />}
        <span>{enabled ? "CC On" : supported ? "Live CC" : "CC N/A"}</span>
      </button>

      <AnimatePresence>
        {enabled && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="rounded-xl border px-3 py-2 text-xs leading-relaxed"
            style={{
              backgroundColor: "var(--bg-surface-elevated)",
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
            }}
            aria-live="polite"
          >
            <span className="mr-2 text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--accent)" }}>
              Live · Not saved
            </span>
            <span>{caption || "Listening for speech…"}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
