"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean> | null>(null);

  // Check which providers are enabled in Supabase so users never hit a raw 400 JSON page.
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.external) {
          setEnabledMap(data.external as Record<string, boolean>);
        }
      })
      .catch(() => {});
  }, []);

  const signInWith = async (provider: ProviderId, label: string) => {
    if (!supabase) {
      onError?.("Supabase is not configured yet.");
      return;
    }

    if (enabledMap && enabledMap[provider] === false) {
      onError?.(
        `${label} login isn't enabled yet in Supabase Dashboard (Authentication → Providers → ${label}). Use Email sign-in right below for now!`,
      );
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
        onError?.(`${label} sign-in unavailable: ${error.message}`);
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
          const disabledInSupabase = enabledMap ? enabledMap[p.id] === false : false;
          return (
            <button
              key={p.id}
              type="button"
              disabled={loadingProvider !== null}
              onClick={() => signInWith(p.id, p.label)}
              title={
                disabledInSupabase
                  ? `Enable ${p.label} in Supabase Dashboard → Authentication → Providers`
                  : `Continue with ${p.label}`
              }
              className="inline-flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: "var(--bg-surface-elevated)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
                opacity: disabledInSupabase ? 0.65 : 1,
              }}
            >
              <span className="inline-flex items-center gap-2">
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
              </span>
              {disabledInSupabase && (
                <span
                  className="text-[9px] font-semibold uppercase tracking-wide"
                  style={{ color: "var(--text-muted)" }}
                >
                  Setup
                </span>
              )}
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
