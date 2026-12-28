"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, CheckCircle2, ExternalLink, Plus, Repeat2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { FeedDensityBar, type FeedDensity } from "@/components/FeedDensityBar";
import { Badge } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { KINORA_SPRING } from "@/lib/motion";
import { createClient } from "@/lib/supabase/client";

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

const DEFAULT_ITEMS: FeedItem[] = [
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
];

const FILTERS = ["ALL", "GITHUB_PR", "FIGMA", "LIVE_URL", "VIDEO"] as const;

export default function ProofFeedPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const [items, setItems] = useState<FeedItem[]>(DEFAULT_ITEMS);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const [upvoted, setUpvoted] = useState<string[]>([]);
  const [density, setDensity] = useState<FeedDensity>("editorial");
  const [postOpen, setPostOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [artifact, setArtifact] = useState<FeedItem["artifact"]>("LIVE_URL");
  const [link, setLink] = useState("");
  const [tag, setTag] = useState("Build");

  const loadLiveProofs = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("proof_verifications")
      .select("id, provider, artifact_url, verified_title, verified_status, metadata")
      .order("verified_at", { ascending: false })
      .limit(12);
    if (data && data.length > 0) {
      const mapped: FeedItem[] = data.map((row) => ({
        id: row.id,
        author: "Community Builder",
        username: "gaurav",
        title: row.verified_title || row.artifact_url,
        summary: `Verified ${String(row.provider).replace("_", " ")} deliverable (${row.verified_status ?? "VERIFIED"}).`,
        artifact:
          row.provider === "GITHUB_PR"
            ? "GITHUB_PR"
            : row.provider === "FIGMA"
              ? "FIGMA"
              : "LIVE_URL",
        link: row.artifact_url,
        votes: 12,
        tag: "Verified",
      }));
      setItems([...mapped, ...DEFAULT_ITEMS]);
    }
  }, [supabase]);

  useEffect(() => {
    void loadLiveProofs();
  }, [loadLiveProofs]);

  const submitDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const cleanUrl = link.trim() || "/missions";
    const newItem: FeedItem = {
      id: `pf-${Date.now()}`,
      author: profile?.full_name || user?.email?.split("@")[0] || "You",
      username: profile?.username || "gaurav",
      title: title.trim(),
      summary: summary.trim() || "Shipped deliverable shared on KINORA Proof Feed.",
      artifact,
      link: cleanUrl,
      votes: 1,
      tag: tag.trim() || "Build",
    };
    setItems((prev) => [newItem, ...prev]);

    if (supabase && user && cleanUrl.startsWith("https://")) {
      await supabase.from("proof_verifications").insert({
        user_id: user.id,
        provider: artifact === "GITHUB_PR" ? "GITHUB_PR" : artifact === "FIGMA" ? "FIGMA" : "CUSTOM_URL",
        artifact_url: cleanUrl,
        verified_title: title.trim(),
        verified_status: "SUBMITTED",
      });
    }

    setTitle("");
    setSummary("");
    setLink("");
    setPostOpen(false);
    toast("Deliverable published to the Proof Feed!", "success");
  };

  const visible = items.filter((i) => filter === "ALL" || i.artifact === filter);

  return (
    <AppShell
      eyebrow="Live Proof Feed"
      title="Shipped work, verified by peers."
      subtitle="A Product Hunt × GitHub stream of real deliverables built inside KINORA swaps and missions."
      action={
        <button
          type="button"
          onClick={() => setPostOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          <Plus className="h-3.5 w-3.5" /> Post deliverable
        </button>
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

      <div className="mb-4">
        <FeedDensityBar value={density} onChange={setDensity} count={visible.length} />
      </div>

      <div
        className={
          density === "grid"
            ? "grid grid-cols-1 gap-4 md:grid-cols-2"
            : density === "compact"
              ? "space-y-2"
              : "space-y-3"
        }
      >
        {visible.map((item) => {
          const liked = upvoted.includes(item.id);
          return (
            <article
              key={item.id}
              className={`surface-card rounded-2xl flex flex-col gap-3 ${
                density === "compact"
                  ? "px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  : density === "grid"
                    ? "p-5 justify-between"
                    : "p-5 sm:flex-row sm:items-center sm:justify-between"
              }`}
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

      {/* Post Deliverable Modal */}
      <AnimatePresence>
        {postOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPostOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={submitDeliverable}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={KINORA_SPRING}
              className="surface-card w-full max-w-md rounded-2xl p-6 space-y-3.5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    Post shipped deliverable
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    Share what you built with peers and invite feedback or swaps.
                  </p>
                </div>
                <button type="button" onClick={() => setPostOpen(false)} className="p-1.5 rounded-lg cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What did you ship?"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Short summary of the result..."
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none resize-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={artifact}
                  onChange={(e) => setArtifact(e.target.value as FeedItem["artifact"])}
                  className="rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                >
                  <option value="LIVE_URL">Live URL</option>
                  <option value="GITHUB_PR">GitHub PR</option>
                  <option value="FIGMA">Figma</option>
                  <option value="VIDEO">Demo Video</option>
                </select>
                <input
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="Tag (e.g. Hardware)"
                  className="rounded-xl border px-3 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                />
              </div>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://github.com/... or demo link"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                className="w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer hover:opacity-90"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                Publish to Feed
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
