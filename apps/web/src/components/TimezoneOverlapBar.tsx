"use client";

import React, { useMemo } from "react";
import { Clock } from "lucide-react";

const COUNTRY_UTC_OFFSETS: Record<string, number> = {
  IN: 5.5,
  SG: 8,
  GB: 0,
  DE: 1,
  US: -5,
  CA: -5,
  AE: 4,
  JP: 9,
  AU: 10,
};

/** 24-hour mutual waking-hour overlap visualizer between you and a candidate. */
export function TimezoneOverlapBar({
  candidateName,
  countryCode,
}: {
  candidateName: string;
  countryCode: string;
}) {
  const { overlapCount, hours } = useMemo(() => {
    const myOffset = -new Date().getTimezoneOffset() / 60;
    const theirOffset = COUNTRY_UTC_OFFSETS[countryCode?.toUpperCase()] ?? 5.5;
    const delta = theirOffset - myOffset;

    const list = Array.from({ length: 24 }, (_, h) => {
      const theirHour = ((h + delta) % 24 + 24) % 24;
      const myAwake = h >= 9 && h <= 22;
      const theirAwake = theirHour >= 9 && theirHour <= 22;
      return {
        hour: h,
        both: myAwake && theirAwake,
        mineOnly: myAwake && !theirAwake,
        theirsOnly: !myAwake && theirAwake,
      };
    });
    return { overlapCount: list.filter((x) => x.both).length, hours: list };
  }, [countryCode]);

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between text-[10px]" style={{ color: "var(--text-muted)" }}>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" style={{ color: "var(--accent)" }} />
          Overlap with {candidateName.split(" ")[0]} ({countryCode || "IN"})
        </span>
        <span className="font-semibold tabular-nums" style={{ color: "var(--text-secondary)" }}>
          {overlapCount}h mutual
        </span>
      </div>
      <div className="grid gap-[2px]" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }} aria-label={`${overlapCount} mutual waking hours`}>
        {hours.map((slot) => (
          <span
            key={slot.hour}
            title={`${String(slot.hour).padStart(2, "0")}:00 local${slot.both ? " — great swap window" : ""}`}
            className="h-2 rounded-[2px]"
            style={{
              backgroundColor: slot.both
                ? "var(--accent)"
                : slot.mineOnly || slot.theirsOnly
                  ? "var(--border-default)"
                  : "var(--bg-surface-elevated)",
              opacity: slot.both ? 0.9 : slot.mineOnly || slot.theirsOnly ? 0.45 : 0.35,
            }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[9px] tabular-nums" style={{ color: "var(--text-muted)" }}>
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
    </div>
  );
}
