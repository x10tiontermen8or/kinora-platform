"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

/**
 * Route-scoped error recovery UI so transient failures keep navigation intact.
 */
export function RouteErrorCard({
  routeLabel,
  error,
  reset,
}: {
  routeLabel: string;
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center px-4 py-16">
      <div className="surface-card w-full rounded-3xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
          {routeLabel} hit an unexpected error
        </h2>
        <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Your saved work is safe. Try reloading this view or head back to the dashboard.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
            ref: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retry view
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface-elevated)",
            }}
          >
            <Home className="h-3.5 w-3.5" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
