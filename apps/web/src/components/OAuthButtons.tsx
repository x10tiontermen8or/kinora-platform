"use client";

import React, { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ProviderId = "google" | "github" | "discord" | "linkedin_oidc";

const PROVIDERS: Array<{ id: ProviderId; label: string; short: string }> = [
  { id: "google", label: "Google", short: "G" },
  { id: "github", label: "GitHub", short: "GH" },
  { id: "discord", label: "Discord", short: "DC" },
  { id: "linkedin_oidc", label: "LinkedIn", short: "in" },
];

export function OAuthButtons({ onError }: { onError?: (msg: string) => void }) {
  const supabase = useMemo(() => createClient(), []);
  const [loadingProvider, setLoadingProvider] = useState<ProviderId | null>(null);

  const signInWith = async (provider: ProviderId) => {
    if (!supabase) {
      onError?.("Supabase is not configured yet.");
      return;
    }
    setLoadingProvider(provider);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/manifesto`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
      if (error) {
        onError?.(
          `${provider} sign-in needs to be enabled in Supabase Dashboard → Authentication → Providers (${error.message}).`,
        );
        setLoadingProvider(null);
      }
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "OAuth sign-in failed.");
      setLoadingProvider(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {PROVIDERS.map((p) => {
          const busy = loadingProvider === p.id;
          return (
            <button
              key={p.id}
              type="button"
              disabled={loadingProvider !== null}
              onClick={() => signInWith(p.id)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: "var(--bg-surface-elevated)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            >
              {busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold"
                  style={{ backgroundColor: "var(--bg-hover)", color: "var(--accent-text)" }}
                >
                  {p.short}
                </span>
              )}
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1" style={{ backgroundColor: "var(--border-subtle)" }} />
        <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
          or email
        </span>
        <div className="h-px flex-1" style={{ backgroundColor: "var(--border-subtle)" }} />
      </div>
    </div>
  );
}
