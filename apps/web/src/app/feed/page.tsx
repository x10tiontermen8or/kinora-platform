"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, CheckCircle2, Database, ExternalLink, MessageSquare, Plus, Repeat2, Send, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { FeedDensityBar, type FeedDensity } from "@/components/FeedDensityBar";
import { ParallaxStage3D } from "@/components/ParallaxStage3D";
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
  verified?: boolean;
}

interface FeedComment {
  id: string;
  post_id: string;
  author_name: string;
  body: string;
  created_at: string;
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
    verified: true,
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
    verified: true,
  },
  {
    id: "pf3",
    author: "Ananya Verma",
    username: "ananya",
    title: "Minimalist Light & Dark Design Token Architecture",
    summary: "Unified brand orange tokens with dark orange and light purple ambient glow across every route.",
    artifact: "LIVE_URL",
    link: "/dashboard",
    votes: 54,
    tag: "UI/UX",
    verified: true,
  },
];

const FILTERS = ["ALL", "GITHUB_PR", "FIGMA", "LIVE_URL", "VIDEO"] as const;
const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export default function ProofFeedPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, openAuth } = useAuth();
  const { toast } = useToast();

  const [items, setItems] = useState<FeedItem[]>(DEFAULT_ITEMS);
  const [live, setLive] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");
  const [upvoted, setUpvoted] = useState<string[]>([]);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, FeedComment[]>>({});
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [density, setDensity] = useState<FeedDensity>("editorial");
  const [postOpen, setPostOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [artifact, setArtifact] = useState<FeedItem["artifact"]>("LIVE_URL");
  const [link, setLink] = useState("");
  const [tag, setTag] = useState("Build");

  const loadLiveFeed = useCallback(async () => {
    if (!supabase) return;
    const { data: posts } = await supabase
      .from("proof_posts")
      .select("id, author_name, author_username, title, summary, artifact, link, tag, verified")
      .order("created_at", { ascending: false })
      .limit(30);

    if (!posts || posts.length === 0) return;
    const postIds = posts.map((p) => p.id);

    const [{ data: votes }, { data: comments }] = await Promise.all([
      supabase.from("proof_upvotes").select("post_id, user_id").in("post_id", postIds),
      supabase
        .from("proof_comments")
        .select("id, post_id, author_name, body, created_at")
        .in("post_id", postIds)
        .order("created_at", { ascending: true }),
    ]);

    const tally: Record<string, number> = {};
    const mine: string[] = [];
    for (const v of votes ?? []) {
      tally[v.post_id] = (tally[v.post_id] ?? 0) + 1;
      if (user && v.user_id === user.id) mine.push(v.post_id);
    }

    const grouped: Record<string, FeedComment[]> = {};
    for (const c of comments ?? []) {
      grouped[c.post_id] = [...(grouped[c.post_id] ?? []), c as FeedComment];
    }

    setItems(
      posts.map((p) => ({
        id: p.id,
        author: p.author_name,
        username: p.author_username,
        title: p.title,
        summary: p.summary,
        artifact: p.artifact as FeedItem["artifact"],
        link: p.link,
        tag: p.tag,
        verified: p.verified,
        votes: tally[p.id] ?? 0,
      })),
    );
    setUpvoted(mine);
    setCommentsByPost(grouped);
    setLive(true);
  }, [supabase, user]);

  useEffect(() => {
    void loadLiveFeed();
  }, [loadLiveFeed]);

  const submitDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const cleanUrl = link.trim() || "/missions";

    if (supabase && user) {
      const { error } = await supabase.from("proof_posts").insert({
        author_id: user.id,
        author_name: profile?.full_name || user.email?.split("@")[0] || "Builder",
        author_username: profile?.username || "builder",
        title: title.trim(),
        summary: summary.trim() || "Shipped deliverable shared on KINORA Proof Feed.",
        artifact,
        link: cleanUrl,
        tag: tag.trim() || "Build",
        verified: cleanUrl.startsWith("https://"),
      });
      if (error) {
        toast(`Could not publish: ${error.message}`, "error");
        return;
      }
      await loadLiveFeed();
    } else {
      const newItem: FeedItem = {
        id: `pf-${Date.now()}`,
        author: profile?.full_name || "You",
        username: profile?.username || "builder",
        title: title.trim(),
        summary: summary.trim() || "Preview deliverable shared locally.",
        artifact,
        link: cleanUrl,
        votes: 1,
        tag: tag.trim() || "Build",
      };
      setItems((prev) => [newItem, ...prev]);
    }

    setTitle("");
    setSummary("");
    setLink("");
    setPostOpen(false);
    toast("Deliverable published to the Proof Feed!", "success");
  };

  const toggleUpvote = async (item: FeedItem) => {
    const liked = upvoted.includes(item.id);
    if (live && isUuid(item.id) && supabase) {
      if (!user) {
        openAuth("signin");
        return;
      }
      if (liked) {
        await supabase.from("proof_upvotes").delete().eq("post_id", item.id).eq("user_id", user.id);
      } else {
        await supabase.from("proof_upvotes").insert({ post_id: item.id, user_id: user.id });
      }
      await loadLiveFeed();
      return;
    }
    setUpvoted((prev) => (liked ? prev.filter((x) => x !== item.id) : [...prev, item.id]));
  };

  const postComment = async (postId: string) => {
    const body = commentDraft.trim();
    if (!body) return;
    if (!user || !supabase || !isUuid(postId)) {
      openAuth("signin");
      return;
    }
    const { error } = await supabase.from("proof_comments").insert({
      post_id: postId,
      author_id: user.id,
      author_name: profile?.full_name || user.email?.split("@")[0] || "Builder",
      body,
    });
    if (error) {
      toast(error.message, "error");
      return;
    }
    setCommentDraft("");
    await loadLiveFeed();
  };

  const visible = items.filter((i) => filter === "ALL" || i.artifact === filter);

  return (
    <AppShell
      eyebrow="Live Proof Feed"
      title="Shipped work, verified by peers."
      subtitle="A Product Hunt × GitHub stream of real deliverables built inside KINORA swaps and missions."
      action={
        <div className="flex items-center gap-2">
          {live && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-500">
              <Database className="h-3 w-3" /> Live DB
            </span>
          )}
          <button
            type="button"
            onClick={() => setPostOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            <Plus className="h-3.5 w-3.5" /> Post deliverable
          </button>
        </div>
      }
    >
      <ParallaxStage3D
        title="Verified Proof Stream"
        subtitle="Move your cursor across this 3-plane stage — every artifact below is tied to real shipped swaps."
        chips={["GitHub PRs", "Figma Specs", "Live Demos", "Zero Fluff"]}
      />
      <div className="mb-4 flex flex-wrap gap-1.5">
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
          const comments = commentsByPost[item.id] ?? [];
          const commentsOpen = openComments === item.id;
          return (
            <article key={item.id} className="surface-card rounded-2xl p-5 space-y-3">
              <div
                className={`flex flex-col gap-3 ${
                  density === "grid" ? "justify-between" : "sm:flex-row sm:items-center sm:justify-between"
                }`}
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={item.verified ? "success" : "default"}>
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
                  {density !== "compact" && (
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {item.summary}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={item.link}
                    className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Inspect
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpenComments(commentsOpen ? null : item.id)}
                    className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: commentsOpen ? "var(--accent)" : "var(--border-default)", color: "var(--text-secondary)" }}
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> {comments.length}
                  </button>
                  <button
                    type="button"
                    onClick={() => toast(`Drafted swap proposal for ${item.author}!`, "success")}
                    className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--accent)", color: "var(--accent-text)" }}
                  >
                    <Repeat2 className="h-3.5 w-3.5" /> Swap
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleUpvote(item)}
                    className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold tabular-nums cursor-pointer"
                    style={{
                      backgroundColor: liked ? "var(--accent)" : "var(--bg-surface-elevated)",
                      color: liked ? "#FFFFFF" : "var(--text-primary)",
                      border: "1px solid var(--border-default)",
                    }}
                  >
                    <ArrowUp className="h-3.5 w-3.5" /> {live ? item.votes : item.votes + (liked ? 1 : 0)}
                  </button>
                </div>
              </div>

              {commentsOpen && (
                <div className="border-t pt-3 space-y-2.5" style={{ borderColor: "var(--border-subtle)" }}>
                  {comments.length === 0 ? (
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      No peer comments yet — share feedback or a follow-up question.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {comments.map((c) => (
                        <div key={c.id} className="rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: "var(--bg-surface-elevated)" }}>
                          <span className="font-semibold mr-2" style={{ color: "var(--text-primary)" }}>
                            {c.author_name}
                          </span>
                          <span style={{ color: "var(--text-secondary)" }}>{c.body}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      value={commentDraft}
                      onChange={(e) => setCommentDraft(e.target.value)}
                      placeholder={user ? "Write a peer comment..." : "Sign in to comment..."}
                      className="flex-1 rounded-full border px-3.5 py-1.5 text-xs outline-none"
                      style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                    />
                    <button
                      type="button"
                      onClick={() => void postComment(item.id)}
                      className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      <Send className="h-3 w-3" /> Post
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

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
