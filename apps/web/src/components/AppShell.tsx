"use client";

import React from "react";
import { AmbientBackdrop } from "./MotionPrimitives";
import { Navbar } from "./Navbar";

export function AppShell({
  eyebrow,
  title,
  subtitle,
  action,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen">
      <AmbientBackdrop />
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-10 md:pt-14">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            {eyebrow && (
              <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-violet-300/90">
                {eyebrow}
              </p>
            )}
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white md:text-4xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm leading-relaxed text-slate-400 md:text-[15px]">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}
