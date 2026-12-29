"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUp,
  Award,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Gift,
  MapPin,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useI18n } from "@/components/I18nProvider";
import { CommunityPulseCard } from "@/components/CommunityPulseCard";
import { CardDeckShuffle3D } from "@/components/CardDeckShuffle3D";
import { LeaderboardsPanel } from "@/components/LeaderboardsPanel";
import { ReferralTracker } from "@/components/ReferralTracker";
import { ShareModal } from "@/components/ShareModal";
import { SkillChallengesPanel } from "@/components/SkillChallengesPanel";
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { downloadIcsFile, buildExchangeIcs } from "@/lib/calendar";
import { createClient } from "@/lib/supabase/client";
import { KINORA_SPRING } from "@/lib/motion";

const TABS = ["Chapters", "Skill Drops", "Feed", "Demo Day", "Mentors", "Tools"] as const;
type Tab = (typeof TABS)[number];

const CHAPTERS = [
  { id: "c1", name: "Bengaluru Builders Club", city: "Bengaluru", members: 142, verified: true },
  { id: "c2", name: "IIT Bombay Maker Circle", city: "Mumbai", members: 98, verified: true },
  { id: "c3", name: "Delhi Design & Code", city: "Delhi", members: 76, verified: true },
  { id: "c4", name: "Kochi Indie Hackers", city: "Kochi", members: 54, verified: false },
];

const DROPS = [
  { id: "d1", title: "Ship a landing page in 48h", reward: 40, ends: "Ends Sunday", participants: 28 },
  { id: "d2", title: "Build an ESP32 desk alert", reward: 60, ends: "Ends Tuesday", participants: 14 },
  { id: "d3", title: "Design a 3-screen mobile flow", reward: 45, ends: "Ends Thursday", participants: 19 },
];

const FEED = [
  { id: "f1", author: "Meera Nair", artifact: "PR", title: "Animated 3-way circular SVG graph", votes: 24, mission: "Launch Site v1" },
  { id: "f2", author: "Kabir Rao", artifact: "FIGMA", title: "ESP32 minimalist aluminum enclosure v2", votes: 18, mission: "Smart Desk Sensor" },
  { id: "f3", author: "Ananya Verma", artifact: "VIDEO", title: "45s demo reel for campus beta launch", votes: 31, mission: "Launch Site v1" },
];

const MENTORS = [
  { id: "m1", name: "Dev Kulkarni", skill: "React Native + Expo", slot: "Sat · 11:00 AM", rate: "35 cr / hr" },
  { id: "m2", name: "Rohan Mehta", skill: "First 1,000 Users", slot: "Sun · 5:00 PM", rate: "30 cr / hr" },
  { id: "m3", name: "Gaurav Sharma", skill: "Supabase & RLS Audit", slot: "Thu · 8:00 PM", rate: "40 cr / hr" },
];

export default function CommunityPage() {
  const { toast } = useToast();
  const { user, profile, openAuth } = useAuth();
  const { t } = useI18n();
  const supabase = useMemo(() => createClient(), []);
  const tabLabel = (name: Tab) => {
    const map: Record<Tab, string> = {
      Chapters: t("comm.chapters"),
      "Skill Drops": t("comm.drops"),
      Feed: t("comm.feed"),
      "Demo Day": t("comm.demoDay"),
      Mentors: t("comm.mentors"),
      Tools: t("comm.tools"),
    };
    return map[name] ?? name;
  };
  const [tab, setTab] = useState<Tab>("Chapters");
  const [liveChapters, setLiveChapters] = useState(CHAPTERS);
  const [liveDrops, setLiveDrops] = useState(DROPS);
  const [joinedChapters, setJoinedChapters] = useState<string[]>([]);
  const [joinedDrops, setJoinedDrops] = useState<string[]>([]);
  const [votedFeed, setVotedFeed] = useState<string[]>([]);
  const [idea, setIdea] = useState("");
  const [teamSuggestion, setTeamSuggestion] = useState<string[] | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const loadCommunity = useCallback(async () => {
    if (!supabase) return;
    const [{ data: ch }, { data: dr }] = await Promise.all([
      supabase.from("chapters").select("id, name, city, member_count, verified").order("member_count", { ascending: false }),
      supabase.from("skill_drops").select("id, title, credit_reward, ends_at").order("ends_at", { ascending: true }),
    ]);
    if (ch && ch.length > 0) {
      setLiveChapters(ch.map((c) => ({ id: c.id, name: c.name, city: c.city, members: c.member_count, verified: c.verified })));
    }
    if (dr && dr.length > 0) {
      setLiveDrops(dr.map((d) => ({ id: d.id, title: d.title, reward: Number(d.credit_reward), ends: `Ends ${new Date(d.ends_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`, participants: 12 })));
    }
    if (user) {
      const [{ data: cm }, { data: de }] = await Promise.all([
        supabase.from("chapter_members").select("chapter_id").eq("user_id", user.id),
        supabase.from("drop_entries").select("drop_id").eq("user_id", user.id),
      ]);
      setJoinedChapters((cm ?? []).map((r) => r.chapter_id));
      setJoinedDrops((de ?? []).map((r) => r.drop_id));
    }
  }, [supabase, user]);

  useEffect(() => {
    void loadCommunity();
  }, [loadCommunity]);

  const toggleChapterJoin = async (chapterId: string, name: string) => {
    const isUuid = /^[0-9a-f-]{36}$/i.test(chapterId);
    const joined = joinedChapters.includes(chapterId);
    if (supabase && isUuid) {
      if (!user) {
        openAuth("signin");
        return;
      }
      if (joined) {
        await supabase.from("chapter_members").delete().eq("chapter_id", chapterId).eq("user_id", user.id);
        setJoinedChapters((p) => p.filter((x) => x !== chapterId));
        toast(`Left ${name}`, "info");
      } else {
        await supabase.from("chapter_members").insert({ chapter_id: chapterId, user_id: user.id });
        setJoinedChapters((p) => [...p, chapterId]);
        toast(`Joined ${name}!`, "success");
      }
      return;
    }
    setJoinedChapters((p) => (joined ? p.filter((x) => x !== chapterId) : [...p, chapterId]));
    toast(joined ? `Left ${name}` : `Requested to join ${name}`, "success");
  };

  const toggleDropJoin = async (dropId: string, title: string) => {
    const isUuid = /^[0-9a-f-]{36}$/i.test(dropId);
    const joined = joinedDrops.includes(dropId);
    if (supabase && isUuid) {
      if (!user) {
        openAuth("signin");
        return;
      }
      if (joined) {
        await supabase.from("drop_entries").delete().eq("drop_id", dropId).eq("user_id", user.id);
        setJoinedDrops((p) => p.filter((x) => x !== dropId));
        toast(`Left "${title}"`, "info");
      } else {
        await supabase.from("drop_entries").insert({ drop_id: dropId, user_id: user.id });
        setJoinedDrops((p) => [...p, dropId]);
        toast(`Joined "${title}" sprint!`, "success");
      }
      return;
    }
    setJoinedDrops((p) => (joined ? p : [...p, dropId]));
    toast(`Joined "${title}" sprint!`, "success");
  };

  const referralCode = profile?.username ? `KINORA-${profile.username.toUpperCase()}` : "KINORA-BUILD";
  const referralUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth?ref=${referralCode}`
      : `https://kinora.app/auth?ref=${referralCode}`;

  const assembleTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;
    setTeamSuggestion([
      "Product Lead · Gaurav (Coordination & Supabase)",
      "UI/UX Designer · Ananya (Design system & flows)",
      "Frontend Engineer · Meera (Next.js + Motion)",
      "Growth & Storytelling · Rohan (Launch & positioning)",
    ]);
    toast("Balanced 4-person crew suggested!", "success");
  };

  const openInviteShare = () => {
    setShareOpen(true);
    toast("Your invite link is ready to share!", "success");
  };

  return (
    <AppShell
      eyebrow={t("comm.eyebrow")}
      title={t("comm.title")}
      subtitle={t("comm.subtitle")}
      action={
        <Button
          variant="secondary"
          onClick={openInviteShare}
        >
          <Gift className="h-3.5 w-3.5" /> {t("comm.invite")}
        </Button>
      }
    >
      {/* Tabs with morphing layoutId spring pill */}
      <div
        className="mb-7 inline-flex flex-wrap gap-1 rounded-2xl border p-1"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
      >
        {TABS.map((tabItem) => {
          const active = tab === tabItem;
          return (
            <button
              key={tabItem}
              onClick={() => setTab(tabItem)}
              className="relative rounded-xl px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors"
              style={{
                color: active ? "#FFFFFF" : "var(--text-secondary)",
              }}
            >
              {active && (
                <motion.span
                  layoutId="community-active-tab"
                  transition={KINORA_SPRING}
                  className="absolute inset-0 rounded-xl"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              )}
              <span className="relative z-10">
                {tabLabel(tabItem)}
              </span>
            </button>
          );
        })}
      </div>

      {/* #1 Chapters */}
      <CommunityPulseCard />

      {tab === "Chapters" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {liveChapters.map((c) => {
            const joined = joinedChapters.includes(c.id);
            return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0.92, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="surface-card rounded-2xl p-5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {c.name}
                  </h3>
                  {c.verified && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                </div>
                <p className="mt-1 flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                  <MapPin className="h-3 w-3" /> {c.city} · <Users className="h-3 w-3" /> {c.members} builders
                </p>
              </div>
              <Button variant={joined ? "primary" : "secondary"} onClick={() => void toggleChapterJoin(c.id, c.name)}>
                {joined ? "Joined ✓" : t("comm.joinHub")}
              </Button>
            </motion.div>
          );
          })}
        </div>
      )}

      {/* #2 Skill Drops */}
      {tab === "Skill Drops" && (
        <div className="space-y-5">
          <CardDeckShuffle3D items={liveDrops} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {liveDrops.map((d) => {
            const joined = joinedDrops.includes(d.id);
            return (
              <div key={d.id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <Badge tone="accent">
                    <Flame className="h-3 w-3" /> +{d.reward} cr
                  </Badge>
                  <h3 className="mt-3 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {d.title}
                  </h3>
                  <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                    <Clock className="inline h-3 w-3 mr-1" /> {d.ends} · {d.participants} joined
                  </p>
                </div>
                <Button
                  variant={joined ? "secondary" : "primary"}
                  onClick={() => void toggleDropJoin(d.id, d.title)}
                >
                  {joined ? "Joined ✓" : "Join 48h sprint"}
                </Button>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* #6 Build-in-Public Feed */}
      {tab === "Feed" && (
        <div className="space-y-3">
          {FEED.map((post) => {
            const voted = votedFeed.includes(post.id);
            return (
              <div key={post.id} className="surface-card rounded-2xl p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge>{post.artifact}</Badge>
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {post.author} · {post.mission}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {post.title}
                  </h3>
                </div>
                <Button
                  variant={voted ? "primary" : "secondary"}
                  onClick={() => setVotedFeed((p) => (p.includes(post.id) ? p.filter((x) => x !== post.id) : [...p, post.id]))}
                >
                  <ArrowUp className="h-3.5 w-3.5" /> {post.votes + (voted ? 1 : 0)}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* #4 Demo Day + #20 Sponsored Missions */}
      {tab === "Demo Day" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="surface-card rounded-2xl p-6">
            <Badge tone="accent">
              <Trophy className="h-3 w-3" /> Monthly Demo Day
            </Badge>
            <h3 className="mt-3 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              January Builder Showcase
            </h3>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Completed missions get featured, voted on by the community, and discovered by early-stage startups.
            </p>
            <Button className="mt-4" onClick={() => toast("Demo Day reminder saved!", "success")}>
              Submit mission
            </Button>
          </div>
          <div className="surface-card rounded-2xl p-6">
            <Badge tone="success">
              <Award className="h-3 w-3" /> Sponsored Pool · ₹25,000
            </Badge>
            <h3 className="mt-3 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              Build an Open-Source Plugin Challenge
            </h3>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Partnered startups fund real mission pools — top shipped deliverables split rewards transparently via Contribution Splits.
            </p>
            <Button variant="secondary" className="mt-4" onClick={() => toast("Registered interest for Sponsored Missions!", "info")}>
              View brief
            </Button>
          </div>
        </div>
      )}

      {/* #7 Mentor Hours + #9 .ics Calendar Sync */}
      {tab === "Mentors" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {MENTORS.map((m) => (
            <div key={m.id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {m.name}
                </h3>
                <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                  {m.skill}
                </p>
                <p className="mt-2 text-[11px] font-medium" style={{ color: "var(--accent-text)" }}>
                  {m.slot} · {m.rate}
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  const ics = buildExchangeIcs({
                    title: `Mentor Session: ${m.name} (${m.skill})`,
                    description: `Booked on KINORA at ${m.rate}`,
                    startIso: new Date(Date.now() + 86400_000 * 2).toISOString(),
                  });
                  downloadIcsFile(`kinora-mentor-${m.id}.ics`, ics);
                  toast("Calendar invite (.ics) downloaded!", "success");
                }}
              >
                Book + download .ics
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* #5 Embeddable Badge + #11 Smart Team Auto-Assembler + #10 Skill Checks */}
      {tab === "Tools" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form onSubmit={assembleTeam} className="surface-card rounded-2xl p-6 space-y-3">
            <Badge tone="accent">
              <Sparkles className="h-3 w-3" /> Smart Team Assembler
            </Badge>
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Paste a project idea → balanced 4-role crew
            </h3>
            <textarea
              rows={2}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g. Build a smart campus parking sensor app..."
              className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none resize-none"
              style={{
                backgroundColor: "var(--bg-input)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            />
            <Button type="submit">Assemble team</Button>
            {teamSuggestion && (
              <ul className="mt-2 space-y-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                {teamSuggestion.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            )}
          </form>

          <div className="surface-card rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Embeddable README Proof Badge
            </h3>
            <img src="/api/v1/badge/gaurav" alt="KINORA Verified Builder badge" className="h-7" />
            <code
              className="block rounded-xl border p-3 text-[11px] break-all"
              style={{
                backgroundColor: "var(--bg-input)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              ![KINORA](https://kinora.app/api/v1/badge/gaurav)
            </code>
            <Button
              variant="secondary"
              onClick={() => {
                navigator.clipboard?.writeText("![KINORA](https://kinora.app/api/v1/badge/gaurav)");
                toast("Badge markdown copied!", "success");
              }}
            >
              <Copy className="h-3.5 w-3.5" /> Copy Markdown
            </Button>
          </div>
        </div>
      )}

      <SkillChallengesPanel />

      <LeaderboardsPanel />

      <ReferralTracker />

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={referralUrl}
        title="Invite builders (+25 cr)"
        subtitle="Share your personal referral link. You both earn +25 non-cash credits after their first verified swap."
        shareText={`Join me on KINORA using code ${referralCode} — swap skills directly and ship real proof-of-work missions.`}
      />
    </AppShell>
  );
}
