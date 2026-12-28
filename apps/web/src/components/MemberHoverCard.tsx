"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";

/**
 * #8 GitHub / Notion-style Contextual Hover Preview Card for members.
 */
export function MemberHoverCard({
  fullName,
  username,
  initials,
  accentGradient = "from-orange-500 to-amber-500",
  location,
  verified = false,
  reliability = 96,
  completedCount = 4,
  topSkill,
  children,
}: {
  fullName: string;
  username: string;
  initials: string;
  accentGradient?: string;
  location?: string;
  verified?: boolean;
  reliability?: number;
  completedCount?: number;
  topSkill?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={KINORA_SPRING}
            className="surface-card absolute left-0 top-full z-[70] mt-2 w-64 rounded-2xl p-4 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accentGradient} text-xs font-semibold text-white`}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1 truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  {fullName}
                  {verified && <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />}
                </p>
                <p className="truncate text-[10px]" style={{ color: "var(--text-muted)" }}>
                  @{username}
                </p>
              </div>
            </div>
            {location && (
              <p className="mt-2.5 flex items-center gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                <MapPin className="h-3 w-3" /> {location}
              </p>
            )}
            <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-[10px]" style={{ borderColor: "var(--border-subtle)" }}>
              <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                <ShieldCheck className="h-3 w-3" /> {reliability}% on-time
              </span>
              <span style={{ color: "var(--text-muted)" }}>{completedCount} swaps</span>
            </div>
            {topSkill && (
              <p className="mt-1.5 text-[10px]" style={{ color: "var(--accent-text)" }}>
                Top skill: {topSkill}
              </p>
            )}
            <Link
              href={`/u/${username}`}
              className="mt-3 inline-flex w-full items-center justify-center rounded-full border py-1.5 text-[11px] font-semibold hover:bg-[var(--bg-hover)]"
              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
            >
              Open Proof Portfolio
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
