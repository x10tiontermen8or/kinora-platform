"use client";

import React, { useEffect, useRef, useState } from "react";
import { Globe2 } from "lucide-react";

const SKILL_NODES = [
  "UI/UX Design", "Next.js", "ESP32 IoT", "Supabase", "Figma", "Expo Mobile",
  "TypeScript", "Arduino", "CAD 3D", "Growth", "Python", "Motion 3D",
  "Rust", "Postgres", "Razorpay", "WebRTC", "AI Agents", "Copywriting",
];

interface SphereNode {
  label: string;
  x: number;
  y: number;
  z: number;
}

/**
 * Interactive 3D Rotating Skill Globe (trigonometric Canvas 3D projection).
 * Drag to orbit with smooth damping inertia; click a node to highlight or filter.
 */
export function OrbitSphere3D({
  onSelectSkill,
}: {
  onSelectSkill?: (skill: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<string>("Motion 3D");
  const angleRef = useRef({ rx: 0.28, ry: 0, vx: 0, vy: 0.004 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const projectedRef = useRef<Array<{ label: string; sx: number; sy: number; scale: number }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const nodes: SphereNode[] = SKILL_NODES.map((label, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / SKILL_NODES.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        label,
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi),
        z: Math.sin(phi) * Math.sin(theta),
      };
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 280;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const accentRgb = isLight ? "139, 92, 246" : "255, 102, 0";
      const textMain = isLight ? "#111318" : "#f5f5f4";

      if (!dragRef.current.active && !reduced) {
        angleRef.current.ry += angleRef.current.vy;
        angleRef.current.rx += angleRef.current.vx;
        angleRef.current.vx *= 0.94;
        angleRef.current.vy += (0.004 - angleRef.current.vy) * 0.04;
      }

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.36;
      const cosY = Math.cos(angleRef.current.ry);
      const sinY = Math.sin(angleRef.current.ry);
      const cosX = Math.cos(angleRef.current.rx);
      const sinX = Math.sin(angleRef.current.rx);

      // Soft core wireframe aura
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${accentRgb}, 0.22)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      const projected = nodes.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;
        const fov = 3.1;
        const scale = fov / (fov - z2);
        return {
          label: n.label,
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          z: z2,
          scale,
        };
      });

      // Connect nearby front nodes with depth lines
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < radius * 0.95 && a.z > -0.2 && b.z > -0.2) {
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle = `rgba(${accentRgb}, ${(0.18 * ((a.z + b.z + 2) / 4)).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      projected.sort((a, b) => a.z - b.z);
      projectedRef.current = projected.map((p) => ({
        label: p.label,
        sx: p.sx,
        sy: p.sy,
        scale: p.scale,
      }));

      for (const p of projected) {
        const depthAlpha = Math.max(0.24, Math.min(1, (p.z + 1.15) / 2.0));
        const isSel = p.label === selected;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, (isSel ? 5.5 : 3.2) * p.scale, 0, Math.PI * 2);
        ctx.fillStyle = isSel
          ? "#ff6600"
          : `rgba(${accentRgb}, ${(depthAlpha * 0.9).toFixed(2)})`;
        ctx.fill();

        ctx.font = `${isSel ? 700 : 600} ${Math.round(10.5 * p.scale)}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillStyle = isSel
          ? "#ff6600"
          : isLight
            ? `rgba(17,19,24,${depthAlpha.toFixed(2)})`
            : `rgba(245,245,244,${depthAlpha.toFixed(2)})`;
        if (isSel) {
          ctx.shadowColor = `rgba(${accentRgb}, 0.65)`;
          ctx.shadowBlur = 10;
        }
        ctx.fillText(p.label, p.sx, p.sy - 6 * p.scale);
        ctx.shadowBlur = 0;
        void textMain;
      }

      if (!reduced) raf = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(raf);
  }, [selected]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    angleRef.current.ry += dx * 0.008;
    angleRef.current.rx = Math.max(-1.2, Math.min(1.2, angleRef.current.rx + dy * 0.008));
    angleRef.current.vy = dx * 0.0012;
    angleRef.current.vx = dy * 0.001;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.active) {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      let hit: string | null = null;
      let best = 24;
      for (const p of projectedRef.current) {
        const d = Math.hypot(p.sx - px, p.sy - py);
        if (d < best) {
          best = d;
          hit = p.label;
        }
      }
      if (hit) {
        setSelected(hit);
        onSelectSkill?.(hit);
      }
    }
    dragRef.current.active = false;
  };

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
          <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
            3D Skill Globe
          </p>
        </div>
        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
          style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-text)" }}
        >
          Focus: {selected}
        </span>
      </div>
      <p className="mb-2 text-[11px]" style={{ color: "var(--text-secondary)" }}>
        Drag to spin in 3D or tap any skill node to filter matches.
      </p>
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="h-64 w-full cursor-grab touch-none active:cursor-grabbing"
        aria-label="Interactive 3D rotating skill globe"
      />
    </div>
  );
}
