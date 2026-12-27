"use client";

import React from "react";
import { FadeIn } from "./MotionPrimitives";

export function ManifestoSection() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-20 text-center">
      <FadeIn>
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-slate-500">
          Why we&apos;re building this
        </p>
        <blockquote className="mt-6 text-2xl font-normal leading-[1.35] tracking-[-0.025em] text-white sm:text-3xl md:text-4xl">
          Courses give you videos.{" "}
          <span
            className="italic text-violet-300"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
          >
            People
          </span>{" "}
          give you momentum. Every time you trade what you know for what you need, you walk away
          with a new skill, a collaborator, and{" "}
          <span
            className="italic text-sky-300"
            style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
          >
            proof
          </span>{" "}
          you actually built it.
        </blockquote>
        <p className="mt-6 text-xs uppercase tracking-[0.2em] text-slate-500">
          Founder Note · Built for builders, designers &amp; curious minds
        </p>
      </FadeIn>
    </section>
  );
}
