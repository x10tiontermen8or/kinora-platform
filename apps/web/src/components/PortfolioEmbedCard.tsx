"use client";

import React, { useEffect, useState } from "react";
import { Code2, Copy, ExternalLink, Sparkles } from "lucide-react";
import { useToast } from "./ToastProvider";

/** Shareable Markdown & HTML profile badge snippet studio. */
export function PortfolioEmbedCard({
  username,
  fullName,
  completedCount,
}: {
  username: string;
  fullName: string;
  completedCount: number;
}) {
  const { toast } = useToast();
  const [format, setFormat] = useState<"markdown" | "html">("markdown");
  const [origin, setOrigin] = useState("https://kinora.app");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const url = `${origin}/u/${username}`;
  const snippet =
    format === "markdown"
      ? `[![${fullName} on KINORA](https://img.shields.io/badge/KINORA-${encodeURIComponent(`${completedCount}_Verified_Swaps`)}-FF6600?style=flat-square)](${url})`
      : `<a href="${url}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#111;color:#fff;font-family:sans-serif;font-size:12px;text-decoration:none;border:1px solid #FF6600;"><strong>KINORA</strong> · ${fullName} (${completedCount} verified)</a>`;

  const copy = () => {
    navigator.clipboard?.writeText(snippet).then(
      () => toast(`${format === "markdown" ? "Markdown" : "HTML"} badge snippet copied.`, "success"),
      () => toast("Could not copy snippet.", "error"),
    );
  };

  return (
    <div className="surface-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <Code2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
            Embed Badge Studio
          </h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Drop your verified KINORA proof badge into a GitHub README or personal site.
          </p>
        </div>

        <div className="inline-flex rounded-full border p-0.5 gap-0.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}>
          {(["markdown", "html"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase cursor-pointer"
              style={{
                backgroundColor: format === f ? "var(--bg-surface-elevated)" : "transparent",
                color: format === f ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold" style={{ borderColor: "var(--accent)", backgroundColor: "var(--bg-surface)", color: "var(--text-primary)" }}>
          <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
          <span>KINORA</span>
          <span className="opacity-40">·</span>
          <span>{fullName}</span>
          <span className="rounded-full px-2 py-0.5 text-[10px] text-white" style={{ backgroundColor: "var(--accent)" }}>
            {completedCount} verified
          </span>
        </span>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline"
          style={{ color: "var(--text-secondary)" }}
        >
          Preview URL <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="relative">
        <pre
          className="overflow-x-auto rounded-xl border p-3 pr-20 text-[11px] font-mono leading-relaxed"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-input)",
            color: "var(--text-secondary)",
          }}
        >
          {snippet}
        </pre>
        <button
          type="button"
          onClick={copy}
          className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-semibold cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-surface)", color: "var(--text-primary)" }}
        >
          <Copy className="h-3 w-3" /> Copy
        </button>
      </div>
    </div>
  );
}
