"use client";

import React, { useRef, useState } from "react";
import { Award, CheckCircle2, Sparkles } from "lucide-react";

interface KineticProofCardProps {
  fullName: string;
  username: string;
  completedCount: number;
  reliability: number;
  topSkill: string;
}

/**
 * #6 Data-Driven Kinetic Proof Card
 * Pointer-reactive 3D perspective tilt + specular sheen for shareable builder identity.
 */
export function KineticProofCard({
  fullName,
  username,
  completedCount,
  reliability,
  topSkill,
}: KineticProofCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 12,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100,
    });
  };

  return (
    <div style={{ perspective: "900px" }} className="w-full">
      <div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
          background:
            "linear-gradient(145deg, var(--bg-surface-elevated), var(--bg-surface))",
          borderColor: "var(--border-default)",
        }}
        className="relative overflow-hidden rounded-2xl border p-6 shadow-sm"
      >
        {/* Dynamic specular metallic sheen */}
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, var(--card-hover-glow-strong), transparent 65%)`,
          }}
        />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div>
            <p
              className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent-text)" }}
            >
              <Sparkles className="h-3 w-3" /> KINORA Proof Card
            </p>
            <h3 className="mt-2 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              {fullName}
            </h3>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              @{username} · {topSkill}
            </p>
          </div>
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl border"
            style={{
              borderColor: "rgba(16, 185, 129, 0.3)",
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              color: "#10b981",
            }}
          >
            <Award className="h-5 w-5" />
          </span>
        </div>

        <div
          className="relative z-10 mt-6 grid grid-cols-2 gap-3 border-t pt-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Verified swaps
            </p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
              {completedCount}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Reliability
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xl font-semibold tabular-nums text-emerald-500">
              {reliability}% <CheckCircle2 className="h-4 w-4" />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
