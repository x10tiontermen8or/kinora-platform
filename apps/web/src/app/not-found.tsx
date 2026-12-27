import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { AmbientBackdrop } from "@/components/MotionPrimitives";

export default function NotFound() {
  return (
    <div
      className="relative flex min-h-screen items-center justify-center px-4"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <AmbientBackdrop />
      <div className="surface-card w-full max-w-md rounded-3xl p-8 text-center">
        <p className="text-5xl font-semibold tracking-[-0.05em]" style={{ color: "var(--accent)" }}>
          404
        </p>
        <h1 className="mt-3 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
          Page not found
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
          This route doesn&apos;t exist yet — head back to explore matches or missions.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back home
          </Link>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium transition-colors"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface-elevated)",
            }}
          >
            <Compass className="h-3.5 w-3.5" /> Discover
          </Link>
        </div>
      </div>
    </div>
  );
}
