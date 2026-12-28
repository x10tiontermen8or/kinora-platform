"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Code2, Copy } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./ToastProvider";

const LANGS = ["typescript", "python", "cpp", "sql"] as const;

/**
 * #3 Live Pair-Programming Code Pad
 * Syncs code buffers across room participants via Supabase Realtime Broadcast.
 */
export function LiveCodePad({ roomId }: { roomId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);
  const [lang, setLang] = useState<(typeof LANGS)[number]>("typescript");
  const [code, setCode] = useState(
    `// KINORA Pair-Programming Pad (synced live)\nfunction calculateFit(skills: number, trust: number) {\n  return Math.round(skills * 0.6 + trust * 0.4);\n}\n`,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    const ch = supabase.channel(`room-code:${roomId}`, {
      config: { broadcast: { self: false } },
    });
    ch.on("broadcast", { event: "code" }, ({ payload }) => {
      if (typeof payload?.code === "string") setCode(payload.code);
      if (typeof payload?.lang === "string") setLang(payload.lang as (typeof LANGS)[number]);
    }).subscribe();
    channelRef.current = ch;
    return () => {
      void supabase.removeChannel(ch);
      channelRef.current = null;
    };
  }, [supabase, roomId]);

  const handleChange = (nextCode: string) => {
    setCode(nextCode);
    if (channelRef.current) {
      void channelRef.current.send({
        type: "broadcast",
        event: "code",
        payload: { code: nextCode, lang },
      });
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast("Code copied!", "success");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Select code and press Ctrl+C.", "info");
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Code2 className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className="rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase cursor-pointer"
              style={{
                borderColor: lang === l ? "var(--accent)" : "var(--border-subtle)",
                color: lang === l ? "var(--accent-text)" : "var(--text-secondary)",
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void copyCode()}
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
        >
          {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <textarea
        rows={10}
        spellCheck={false}
        value={code}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full rounded-xl border p-3.5 font-mono text-xs leading-relaxed outline-none resize-none focus:border-[var(--accent)]"
        style={{
          borderColor: "var(--border-default)",
          backgroundColor: "var(--bg-input)",
          color: "var(--text-primary)",
        }}
        aria-label="Live pair programming code editor"
      />
    </div>
  );
}
