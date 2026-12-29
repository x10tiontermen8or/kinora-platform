"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, GripVertical, Maximize2, Minimize2, RotateCcw, SlidersHorizontal } from "lucide-react";

export interface BentoItemConfig {
  id: string;
  label: string;
  span: 1 | 2;
  node: React.ReactNode;
}

const STORAGE_KEY = "kinora-bento-order-v1";

/** Customizable modular Bento Dashboard grid supporting reorder, span toggle, and layout reset. */
export function BentoDashboardGrid({ items }: { items: BentoItemConfig[] }) {
  const defaultOrder = items.map((i) => i.id);
  const [order, setOrder] = useState<string[]>(defaultOrder);
  const [spans, setSpans] = useState<Record<string, 1 | 2>>({});
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { order?: string[]; spans?: Record<string, 1 | 2> };
        if (Array.isArray(parsed.order)) {
          const valid = parsed.order.filter((id) => defaultOrder.includes(id));
          const missing = defaultOrder.filter((id) => !valid.includes(id));
          setOrder([...valid, ...missing]);
        }
        if (parsed.spans) setSpans(parsed.spans);
      }
    } catch {
      // Ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (nextOrder: string[], nextSpans: Record<string, 1 | 2>) => {
    setOrder(nextOrder);
    setSpans(nextSpans);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ order: nextOrder, spans: nextSpans }));
    } catch {
      // Ignore
    }
  };

  const move = (id: string, delta: -1 | 1) => {
    const idx = order.indexOf(id);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return;
    const copy = [...order];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    persist(copy, spans);
  };

  const toggleSpan = (item: BentoItemConfig) => {
    const current = spans[item.id] ?? item.span;
    const next: 1 | 2 = current === 2 ? 1 : 2;
    persist(order, { ...spans, [item.id]: next });
  };

  const map = new Map(items.map((i) => [i.id, i]));
  const ordered = order.map((id) => map.get(id)).filter((x): x is BentoItemConfig => Boolean(x));

  return (
    <div className="space-y-3 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
          {editing ? "Drag/reorder widgets or toggle half/full width" : "Modular Workspace"}
        </span>
        <div className="flex items-center gap-1.5">
          {editing && (
            <button
              type="button"
              onClick={() => persist(defaultOrder, {})}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer transition-colors"
            style={{
              borderColor: editing ? "var(--accent)" : "var(--border-subtle)",
              backgroundColor: editing ? "var(--accent-soft)" : "var(--bg-surface)",
              color: editing ? "var(--accent)" : "var(--text-secondary)",
            }}
          >
            <SlidersHorizontal className="h-3 w-3" />
            {editing ? "Done editing" : "Customize grid"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        {ordered.map((item, idx) => {
          const span = spans[item.id] ?? item.span;
          return (
            <div
              key={item.id}
              className={`${span === 2 ? "xl:col-span-2" : "xl:col-span-1"} min-w-0 relative`}
            >
              {editing && (
                <div
                  className="mb-1.5 flex items-center justify-between rounded-xl border px-2.5 py-1 text-[10px]"
                  style={{
                    backgroundColor: "var(--bg-surface-elevated)",
                    borderColor: "var(--card-hover-border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <GripVertical className="h-3 w-3" style={{ color: "var(--accent)" }} />
                    {item.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => move(item.id, -1)}
                      className="rounded p-0.5 cursor-pointer disabled:opacity-30 hover:bg-[var(--bg-hover)]"
                      aria-label={`Move ${item.label} earlier`}
                    >
                      <ArrowLeft className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === ordered.length - 1}
                      onClick={() => move(item.id, 1)}
                      className="rounded p-0.5 cursor-pointer disabled:opacity-30 hover:bg-[var(--bg-hover)]"
                      aria-label={`Move ${item.label} later`}
                    >
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSpan(item)}
                      className="rounded p-0.5 cursor-pointer hover:bg-[var(--bg-hover)]"
                      aria-label={`Toggle width for ${item.label}`}
                    >
                      {span === 2 ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                    </button>
                  </div>
                </div>
              )}
              {item.node}
            </div>
          );
        })}
      </div>
    </div>
  );
}
