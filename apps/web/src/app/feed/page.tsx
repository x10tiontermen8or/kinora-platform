"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUp, CheckCircle2, ExternalLink, Repeat2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

interface FeedItem {
  id: string;
  author: string;
  username: string;
  title: string;
  summary: string;
  artifact: "GITHUB_PR" | "FIGMA" | "LIVE_URL" | "VIDEO";
  link: string;
  votes: number;
  tag: string;
}

const ITEMS: FeedItem[] = [
  {
    id: "pf1",
    author: "Meera Nair",
    username: "meera",
    title: "Force-Directed 3-Way Skill Constellation (60fps Canvas)",
    summary: "Replaced static match cards with draggable spring physics and live particle beams tracing circular swaps.",
    artifact: "GITHUB_PR",
    link: "/discover",
    votes: 42,
    tag: "Frontend",
  },
  {
    id: "pf2",
    author: "Kabir Rao",
    username: "kabir",
    title: "ESP32 Air Quality Sensor Aluminum Enclosure v2",
    summary: "CNC-ready CAD enclosure with snap-fit OLED mount and thermal vents tested on 3 prototypes.",
    artifact: "FIGMA",
    link: "/missions",
    votes: 31,
    tag: "Hardware",
  },
  {
    id: "pf3",
    author: "Ananya Verma",
    username: "ananya",
    title: "Minimalist Light & Dark Design Token Architecture",
    summary: "Unified brand orange tokens with WCAG AA contrast across every component and modal.",
    artifact: "LIVE_URL",
    link: "/dashboard",
    votes: 54,
    tag: "UI/UX",
  },
  {
    id: "pf4",
    author: "Rohan Mehta",
    username: "rohan",
    title: "First 100 Campus Builders Launch Playbook",
    summary: "Referral loop, 48h Skill Drops, and Demo Day mechanics that turn learners into repeat shippers.",
    artifact: "VIDEO",
    link: "/community",
    votes: 28,
    tag: "Growth",
  },
];

const FILTERS = ["ALL", "GITHUB_PR", "FIGMA", "LIVE_URL", "VIDEO"] as const;

export default function ProofFeedPage() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const [upvoted, setUpvoted] = useState<string[]>([]);

  const visible = ITEMS.filter((i) => filter === "ALL" || i.artifact === filter);

  return (
    <AppShell
      eyebrow="Live Proof Feed"
      title="Shipped work, verified by peers."
      subtitle="A Product Hunt × GitHub stream of real deliverables built inside KINORA swaps and missions."
      action={
        <Link
          href="/missions"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          <Sparkles className="h-3.5 w-3.5" /> Ship a deliverable
        </Link>
      }
    >
      <div className="mb-6 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                borderColor: active ? "var(--accent)" : "var(--border-subtle)",
                backgroundColor: active ? "var(--accent)" : "var(--bg-surface)",
                color: active ? "#FFFFFF" : "var(--text-secondary)",
              }}
            >
              {f === "ALL" ? "All" : f.replace("_", " ")}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {visible.map((item) => {
          const liked = upvoted.includes(item.id);
          return (
            <article
              key={item.id}
              className="surface-card rounded-2xl p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="success">
                    <CheckCircle2 className="h-3 w-3" /> {item.artifact.replace("_", " ")}
                  </Badge>
                  <Badge>{item.tag}</Badge>
                  <Link
                    href={`/u/${item.username}`}
                    className="text-[11px] font-medium hover:underline"
                    style={{ color: "var(--text-muted)" }}
                  >
                    @{item.username} · {item.author}
                  </Link>
                </div>
                <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  {item.title}
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {item.summary}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={item.link}
                  className="inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-medium hover:bg-[var(--bg-hover)]"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Inspect
                </Link>
                <button
                  type="button"
                  onClick={() => toast(`Drafted swap proposal for ${item.author}!`, "success")}
                  className="inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{ borderColor: "var(--accent)", color: "var(--accent-text)" }}
                >
                  <Repeat2 className="h-3.5 w-3.5" /> Swap
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setUpvoted((prev) =>
                      prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id],
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold tabular-nums cursor-pointer"
                  style={{
                    backgroundColor: liked ? "var(--accent)" : "var(--bg-surface-elevated)",
                    color: liked ? "#FFFFFF" : "var(--text-primary)",
                    border: "1px solid var(--border-default)",
                  }}
                >
                  <ArrowUp className="h-3.5 w-3.5" /> {item.votes + (liked ? 1 : 0)}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
