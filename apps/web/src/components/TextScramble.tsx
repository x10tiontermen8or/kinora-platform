"use client";

import React, { useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/*";

/** Fast <320ms hover character-decode effect for section kickers and featured labels. */
export function TextScramble({ text, className = "" }: { text: string; className?: string }) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const trigger = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    let step = 0;
    timerRef.current = window.setInterval(() => {
      step += 0.5;
      setDisplay(
        text
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < step) return text[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join(""),
      );
      if (step >= text.length && timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
        setDisplay(text);
      }
    }, 24);
  };

  return (
    <span onMouseEnter={trigger} className={`cursor-default ${className}`}>
      {display}
    </span>
  );
}
