import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { AmbientBackdrop } from "@/components/MotionPrimitives";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <AmbientBackdrop />
      <div className="glass-panel w-full max-w-md rounded-3xl p-8 text-center">
        <p className="text-5xl font-semibold tracking-[-0.05em] text-shimmer">404</p>
        <h1 className="mt-3 text-lg font-semibold text-white">Page not found</h1>
        <p className="mt-2 text-sm text-slate-400">
          This route doesn&apos;t exist yet — head back to explore matches or missions.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <Link
            href="/"
            className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#05070D] hover:bg-violet-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back home
          </Link>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white transition-colors"
          >
            <Compass className="h-3.5 w-3.5" /> Discover
          </Link>
        </div>
      </div>
    </div>
  );
}
