"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw, RotateCcw } from "lucide-react";
import { AmbientBackdrop } from "@/components/MotionPrimitives";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App route error:", error);
  }, [error]);

  const isDev = process.env.NODE_ENV === "development";

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center px-4"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <AmbientBackdrop />
      <div className="surface-card relative w-full max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Something went sideways
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
          We hit an unexpected issue while loading this screen. Your data is safe.
        </p>
        {isDev && error.message && (
          <p
            className="mt-3 max-h-24 overflow-auto rounded-xl border p-2.5 text-left font-mono text-[10px]"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface-elevated)",
              color: "var(--text-muted)",
            }}
          >
            {error.message}
          </p>
        )}
        {error.digest && (
          <p className="mt-2 font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
            ref: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Try again
          </button>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface-elevated)",
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Hard reload
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface-elevated)",
            }}
          >
            <Home className="h-3.5 w-3.5" /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}
