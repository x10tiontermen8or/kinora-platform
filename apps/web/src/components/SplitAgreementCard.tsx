"use client";

import React, { useState } from "react";
import { CheckCircle2, Lock, Scale } from "lucide-react";
import { validateSplitsTotal, type ContributionSplit } from "@/lib/collaboration";
import { Badge, Button } from "./ui";
import { useToast } from "./ToastProvider";

export function SplitAgreementCard({
  members,
  creditPool,
}: {
  members: Array<{ name: string; role: string }>;
  creditPool: number;
}) {
  const { toast } = useToast();
  const equal = Math.floor(100 / Math.max(1, members.length));
  const [splits, setSplits] = useState<ContributionSplit[]>(() =>
    members.map((m, i) => ({
      userId: m.name,
      role: m.role,
      sharePercent: i === 0 ? 100 - equal * (members.length - 1) : equal,
    })),
  );
  const [locked, setLocked] = useState(false);

  const check = validateSplitsTotal(splits);

  const updateShare = (idx: number, val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    setSplits((prev) => prev.map((s, i) => (i === idx ? { ...s, sharePercent: clamped } : s)));
  };

  return (
    <div className="surface-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4" style={{ color: "var(--accent)" }} />
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Contribution split agreement
          </h3>
        </div>
        <Badge tone={locked ? "success" : check.valid ? "accent" : "warning"}>
          {locked ? (
            <>
              <Lock className="h-3 w-3" /> Locked
            </>
          ) : (
            `Total: ${check.total}%`
          )}
        </Badge>
      </div>

      <div className="space-y-3">
        {splits.map((s, i) => {
          const credits = Math.round((creditPool * s.sharePercent) / 100);
          return (
            <div key={s.userId} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--text-primary)" }} className="font-medium">
                  {s.userId}{" "}
                  <span className="font-normal" style={{ color: "var(--text-muted)" }}>
                    · {s.role}
                  </span>
                </span>
                <span className="tabular-nums font-semibold" style={{ color: "var(--accent-text)" }}>
                  {s.sharePercent}% ({credits} cr)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                disabled={locked}
                value={s.sharePercent}
                onChange={(e) => updateShare(i, Number(e.target.value))}
                className="w-full accent-[#ff6600] cursor-pointer disabled:opacity-50"
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button
          disabled={locked || !check.valid}
          onClick={() => {
            setLocked(true);
            toast("Contribution split agreement locked at 100%!", "success");
          }}
        >
          {locked ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> Agreement locked
            </>
          ) : (
            "Lock agreement (100%)"
          )}
        </Button>
      </div>
    </div>
  );
}
