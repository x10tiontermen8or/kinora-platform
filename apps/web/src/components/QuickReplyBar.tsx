"use client";

import React from "react";
import { Sparkles } from "lucide-react";

const SLASH_SNIPPETS = [
  { cmd: "/intro", label: "Intro", text: "Hey! Excited to swap skills — I can share my roadmap notes right before we hop on." },
  { cmd: "/slot", label: "Propose slot", text: "Would Thursday or Saturday at 7:30 PM IST work for a focused 45-min session?" },
  { cmd: "/meet", label: "Session room", text: "Let's jump into our live KINORA Session Room when you're ready — zero recording, shared whiteboard ready." },
  { cmd: "/proof", label: "Share proof", text: "Just pushed the deliverable! Drop a quick review once you check it so we can log mutual proof." },
];

/** Quick-reply chips and slash-command composer helpers for Messages. */
export function QuickReplyBar({
  draft,
  onInsert,
}: {
  draft: string;
  onInsert: (text: string) => void;
}) {
  const showSlash = draft.trim().startsWith("/");
  const query = showSlash ? draft.trim().slice(1).toLowerCase() : "";
  const items = showSlash
    ? SLASH_SNIPPETS.filter(
        (s) => s.cmd.slice(1).includes(query) || s.label.toLowerCase().includes(query),
      )
    : SLASH_SNIPPETS;

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 px-1 pb-2">
      <span className="inline-flex items-center gap-1 text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>
        <Sparkles className="h-3 w-3" style={{ color: "var(--accent)" }} />
        {showSlash ? "Snippets" : "Quick reply"}
      </span>
      {items.map((item) => (
        <button
          key={item.cmd}
          type="button"
          onClick={() => onInsert(item.text)}
          className="rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
          style={{
            backgroundColor: showSlash ? "var(--accent-soft)" : "var(--bg-surface)",
            borderColor: showSlash ? "var(--accent)" : "var(--border-subtle)",
            color: showSlash ? "var(--accent)" : "var(--text-secondary)",
          }}
        >
          <span className="font-mono text-[10px] opacity-75 mr-1">{item.cmd}</span>
          {item.label}
        </button>
      ))}
    </div>
  );
}
