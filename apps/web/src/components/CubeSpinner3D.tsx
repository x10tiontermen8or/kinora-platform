"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Award, Coins, Layers, RefreshCw, ShieldCheck, Video } from "lucide-react";

const FACES = [
  { key: "swaps", label: "Swaps", sub: "3-way circular loops", icon: RefreshCw, rx: 0, ry: 0 },
  { key: "credits", label: "Credits", sub: "Atomic Postgres ledger", icon: Coins, rx: 0, ry: -90 },
  { key: "missions", label: "Missions", sub: "Kanban + proof checks", icon: Layers, rx: 0, ry: -180 },
  { key: "rooms", label: "Rooms", sub: "Live-only zero record", icon: Video, rx: 0, ry: 90 },
  { key: "bounties", label: "Bounties", sub: "INR milestone escrow", icon: Award, rx: -90, ry: 0 },
  { key: "proof", label: "Proof", sub: "Verified deliverables", icon: ShieldCheck, rx: 90, ry: 0 },
] as const;

const FACE_TRANSFORMS = [
  "translateZ(96px)",
  "rotateY(90deg) translateZ(96px)",
  "rotateY(180deg) translateZ(96px)",
  "rotateY(-90deg) translateZ(96px)",
  "rotateX(90deg) translateZ(96px)",
  "rotateX(-90deg) translateZ(96px)",
];

/**
 * Interactive 6-face glassmorphic 3D ecosystem cube.
 * Drag to orbit freely in 360 degrees or click face pills to snap cleanly.
 */
export function CubeSpinner3D() {
  const reduced = useReducedMotion();
  const [rot, setRot] = useState({ x: -16, y: 24 });
  const [activeKey, setActiveKey] = useState<string>("swaps");
  const dragRef = useRef<{ active: boolean; x: number; y: number; rx: number; ry: number }>({
    active: false,
    x: 0,
    y: 0,
    rx: -16,
    ry: 24,
  });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || reduced) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRot({
      x: Math.max(-85, Math.min(85, dragRef.current.rx - dy * 0.55)),
      y: dragRef.current.ry + dx * 0.55,
    });
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const focusFace = (face: (typeof FACES)[number]) => {
    setActiveKey(face.key);
    setRot({ x: face.rx, y: face.ry });
  };

  return (
    <div className="surface-card rounded-3xl p-6 flex flex-col items-center gap-6">
      <div className="text-center">
        <p className="editorial-kicker" style={{ color: "var(--accent-text)" }}>
          3D Ecosystem Cube
        </p>
        <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          Drag to spin in 360° or snap to any layer
        </p>
      </div>

      {/* Stage */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="perspective-1000 flex h-64 w-full select-none items-center justify-center touch-none cursor-grab active:cursor-grabbing"
        aria-label="Draggable 3D ecosystem cube"
      >
        <motion.div
          animate={{ rotateX: reduced ? 0 : rot.x, rotateY: reduced ? 0 : rot.y }}
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="preserve-3d relative h-48 w-48"
        >
          {FACES.map((face, idx) => {
            const Icon = face.icon;
            return (
              <div
                key={face.key}
                className="cube-face-3d"
                style={{
                  transform: FACE_TRANSFORMS[idx],
                  borderColor: activeKey === face.key ? "var(--accent)" : "var(--depth-edge)",
                }}
              >
                <div
                  className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border"
                  style={{
                    borderColor: "var(--depth-edge)",
                    backgroundColor: "var(--accent-soft)",
                    color: "var(--accent)",
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                  {face.label}
                </p>
                <p className="mt-1 text-center text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {face.sub}
                </p>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Face Snap Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {FACES.map((face) => {
          const active = activeKey === face.key;
          return (
            <button
              key={face.key}
              type="button"
              onClick={() => focusFace(face)}
              className="rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors"
              style={{
                borderColor: active ? "var(--accent)" : "var(--border-subtle)",
                backgroundColor: active ? "var(--accent)" : "var(--bg-surface-elevated)",
                color: active ? "#ffffff" : "var(--text-secondary)",
              }}
            >
              {face.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
