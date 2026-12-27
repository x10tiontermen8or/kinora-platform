"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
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

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <AmbientBackdrop />
      <div className="glass-panel w-full max-w-md rounded-3xl p-8 text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/12 text-rose-300">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-white">
          Something went sideways
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          We hit an unexpected issue while loading this screen. Your data is safe.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[10px] text-slate-600">ref: {error.digest}</p>
        )}
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <button
            onClick={() => reset()}
            className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#05070D] hover:bg-violet-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white transition-colors"
          >
            <Home className="h-3.5 w-3.5" /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}
