"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";

interface Node {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  fixed?: boolean;
}

interface Edge {
  from: number;
  to: number;
  skill: string;
}

const INITIAL_NODES: Omit<Node, "x" | "y" | "vx" | "vy">[] = [
  { id: "you", label: "You", sub: "Arduino & IoT", color: "#FF6600" },
  { id: "ananya", label: "Ananya", sub: "UI/UX Design", color: "#8B5CF6" },
  { id: "rohan", label: "Rohan", sub: "Growth", color: "#10B981" },
  { id: "meera", label: "Meera", sub: "Frontend", color: "#0EA5E9" },
  { id: "kabir", label: "Kabir", sub: "3D CAD", color: "#F59E0B" },
];

const EDGES: Edge[] = [
  { from: 0, to: 1, skill: "UI/UX" },
  { from: 1, to: 2, skill: "Growth" },
  { from: 2, to: 0, skill: "Arduino" },
  { from: 0, to: 3, skill: "Next.js" },
  { from: 3, to: 4, skill: "CAD" },
  { from: 4, to: 0, skill: "IoT" },
];

/**
 * #1 Interactive Force-Directed Skill Constellation
 * Real spring-physics nodes with DPR-scaled Canvas 2D, drag interaction,
 * and animated particle beams tracing circular skill swap loops.
 */
export function SkillConstellation({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodesRef = useRef<Node[]>([]);
  const dragRef = useRef<number | null>(null);
  const hoverRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState<{ label: string; sub: string } | null>(null);

  const seedNodes = (w: number, h: number) => {
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.34;
    nodesRef.current = INITIAL_NODES.map((n, i) => {
      const angle = (i / INITIAL_NODES.length) * Math.PI * 2 - Math.PI / 2;
      return {
        ...n,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        vx: 0,
        vy: 0,
      };
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodesRef.current.length === 0) seedNodes(rect.width, rect.height);
    };

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let tick = 0;

    const step = () => {
      tick += 0.014;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const nodes = nodesRef.current;
      const isDark = document.documentElement.getAttribute("data-theme") !== "light";

      // Spring + repulsion physics
      if (!prefersReduced) {
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[j].x - nodes[i].x;
            const dy = nodes[j].y - nodes[i].y;
            const dist = Math.hypot(dx, dy) || 1;
            const minDist = 110;
            if (dist < minDist) {
              const force = ((minDist - dist) / minDist) * 0.6;
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;
              if (dragRef.current !== i) {
                nodes[i].vx -= fx;
                nodes[i].vy -= fy;
              }
              if (dragRef.current !== j) {
                nodes[j].vx += fx;
                nodes[j].vy += fy;
              }
            }
          }
        }

        for (const e of EDGES) {
          const a = nodes[e.from];
          const b = nodes[e.to];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const target = Math.min(w, h) * 0.42;
          const pull = (dist - target) * 0.0022;
          if (dragRef.current !== e.from) {
            a.vx += (dx / dist) * pull;
            a.vy += (dy / dist) * pull;
          }
          if (dragRef.current !== e.to) {
            b.vx -= (dx / dist) * pull;
            b.vy -= (dy / dist) * pull;
          }
        }

        nodes.forEach((n, i) => {
          if (dragRef.current === i) return;
          // Gentle centering force
          n.vx += (cx - n.x) * 0.0014;
          n.vy += (cy - n.y) * 0.0014;
          n.vx *= 0.88;
          n.vy *= 0.88;
          n.x = Math.max(42, Math.min(w - 42, n.x + n.vx));
          n.y = Math.max(42, Math.min(h - 42, n.y + n.vy));
        });
      }

      ctx.clearRect(0, 0, w, h);

      // Draw edges + animated cycle particles
      EDGES.forEach((e, idx) => {
        const a = nodes[e.from];
        const b = nodes[e.to];
        const active =
          hoverRef.current === e.from || hoverRef.current === e.to || idx < 3;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = active
          ? idx < 3
            ? "rgba(255, 102, 0, 0.55)"
            : isDark
              ? "rgba(148, 163, 184, 0.4)"
              : "rgba(15, 23, 42, 0.25)"
          : isDark
            ? "rgba(148, 163, 184, 0.16)"
            : "rgba(15, 23, 42, 0.1)";
        ctx.lineWidth = idx < 3 ? 1.8 : 1.1;
        ctx.stroke();

        // Particle beam traveling along active 3-way loop
        if (!prefersReduced && idx < 3) {
          const t = (tick * 0.55 + idx * 0.33) % 1;
          const px = a.x + (b.x - a.x) * t;
          const py = a.y + (b.y - a.y) * t;
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "#FF6600";
          ctx.fill();
        }
      });

      // Draw nodes
      nodes.forEach((n, i) => {
        const isHover = hoverRef.current === i;
        const radius = i === 0 ? 24 : 20;

        ctx.beginPath();
        ctx.arc(n.x, n.y, radius + (isHover ? 5 : 0), 0, Math.PI * 2);
        ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
        ctx.fill();
        ctx.lineWidth = isHover ? 2.5 : 1.8;
        ctx.strokeStyle = n.color;
        ctx.stroke();

        ctx.font = "600 11px Inter, system-ui, sans-serif";
        ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.label, n.x, n.y);
      });

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const findNodeAt = (x: number, y: number) => {
    const idx = nodesRef.current.findIndex((n) => Math.hypot(n.x - x, n.y - y) < 28);
    return idx === -1 ? null : idx;
  };

  return (
    <div className={`surface-card rounded-2xl p-4 ${className}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
          <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
            Interactive 3-Way Skill Constellation
          </span>
          <span className="hidden sm:inline text-[11px]" style={{ color: "var(--text-muted)" }}>
            Drag any node to explore live loops
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (rect) seedNodes(rect.width, rect.height);
          }}
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div className="relative h-64 w-full overflow-hidden rounded-xl border" style={{ borderColor: "var(--border-subtle)" }}>
        <canvas
          ref={canvasRef}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            const { x, y } = getPointerPos(e);
            const hit = findNodeAt(x, y);
            if (hit !== null) {
              dragRef.current = hit;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            const { x, y } = getPointerPos(e);
            if (dragRef.current !== null) {
              nodesRef.current[dragRef.current].x = x;
              nodesRef.current[dragRef.current].y = y;
              nodesRef.current[dragRef.current].vx = 0;
              nodesRef.current[dragRef.current].vy = 0;
            }
            const hit = findNodeAt(x, y);
            hoverRef.current = hit;
            if (hit !== null) {
              const n = nodesRef.current[hit];
              setHovered({ label: n.label, sub: n.sub });
            } else {
              setHovered(null);
            }
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerLeave={() => {
            dragRef.current = null;
            hoverRef.current = null;
            setHovered(null);
          }}
        />
        {hovered && (
          <div
            className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border px-2.5 py-1 text-[11px]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
            }}
          >
            <strong>{hovered.label}</strong> · {hovered.sub}
          </div>
        )}
      </div>
    </div>
  );
}
