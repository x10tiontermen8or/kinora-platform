"use client";

import React, { useRef, useState } from "react";
import { Award, ShieldCheck } from "lucide-react";

/** Collectible 3D spring-tilt holographic foil proof certificate card. */
export function HolographicProofCard({
  fullName,
  username,
  completedCount,
  reliability,
}: {
  fullName: string;
  username: string;
  completedCount: number;
  reliability: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hot: false });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 18,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      hot: true,
    });
  };

  return (
    <div style={{ perspective: "900px" }} className="no-print">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hot: false })}
        className="relative overflow-hidden rounded-3xl border p-6 transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          borderColor: "var(--card-hover-border)",
          background: "linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-surface-elevated) 100%)",
          boxShadow: tilt.hot ? "var(--card-hover-shadow)" : "var(--shadow-card)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.hot ? 0.55 : 0.16,
            background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, var(--card-hover-glow-strong), transparent 68%)`,
          }}
        />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-text)" }}>
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Proof Pass
            </p>
            <h3 className="mt-2 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              {fullName}
            </h3>
            <p className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
              @{username} · kinora.app
            </p>
          </div>
          <Award className="h-7 w-7 shrink-0" style={{ color: "var(--accent)" }} />
        </div>

        <div className="relative mt-5 flex items-end justify-between border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
          <div>
            <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Verified Swaps</p>
            <p className="text-2xl font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{completedCount}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Reliability</p>
            <p className="text-2xl font-bold tabular-nums text-emerald-500">{reliability}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
