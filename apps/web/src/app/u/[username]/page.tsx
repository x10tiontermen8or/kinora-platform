"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Award, CheckCircle2, MapPin, Printer, Share2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { KineticProofCard } from "@/components/KineticProofCard";
import { DeliverableGallery } from "@/components/DeliverableGallery";
import { EditorialHeroSpread } from "@/components/EditorialHeroSpread";
import { HolographicProofCard } from "@/components/HolographicProofCard";
import { PortfolioEmbedCard } from "@/components/PortfolioEmbedCard";
import { PortfolioModeSwitcher, type PortfolioViewMode } from "@/components/PortfolioModeSwitcher";
import { PortfolioScrollRail } from "@/components/PortfolioScrollRail";
import { ShareModal } from "@/components/ShareModal";
import { SwapActivityHeatmap } from "@/components/SwapActivityHeatmap";
import { TrustBadges } from "@/components/TrustBadges";
import { CANDIDATE_PROFILES, CURRENT_USER, PROOF_RECORDS } from "@/lib/mock-data";

export default function PublicPortfolioPage() {
  const params = useParams<{ username: string }>();
  const username = (params?.username ?? "gaurav").toLowerCase();
  const [shareOpen, setShareOpen] = useState(false);
  const [viewMode, setViewMode] = useState<PortfolioViewMode>("visitor");
  const [origin, setOrigin] = useState("https://kinora.app");
  useEffect(() => { setOrigin(window.location.origin); }, []);

  const profile = useMemo(() => {
    const all = [CURRENT_USER, ...CANDIDATE_PROFILES];
    return all.find((p) => p.username.toLowerCase() === username) ?? CURRENT_USER;
  }, [username]);

  const rep = profile.reputation;
  const axes = [
    { label: "Reliability", value: rep.reliability, color: "bg-violet-400" },
    { label: "Communication", value: rep.communication, color: "bg-sky-400" },
    { label: "Skill usefulness", value: rep.skillUsefulness, color: "bg-emerald-400" },
    { label: "Task completion", value: rep.taskCompletion, color: "bg-indigo-400" },
    { label: "Collaboration", value: rep.collaboration, color: "bg-fuchsia-400" },
  ];

  const shareUrl = `${origin}/u/${profile.username}`;

  return (
    <AppShell
      eyebrow="Public Proof Portfolio"
      title={profile.fullName}
      subtitle={`kinora.app/u/${profile.username} · Living proof-of-work résumé backed by verified collaborations`}
      action={
        <div className="flex items-center gap-2 no-print">
          <button
            onClick={() => setShareOpen(true)}
            className="btn-sheen inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: "var(--btn-primary-bg)",
              color: "var(--btn-primary-text)",
            }}
          >
            <Share2 className="h-3.5 w-3.5" />
            Share portfolio
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)] transition-colors"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-secondary)",
            }}
            title="Print résumé"
            aria-label="Print résumé"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PortfolioModeSwitcher mode={viewMode} onChange={setViewMode} />
      </div>

      <PortfolioScrollRail />

      <EditorialHeroSpread
        fullName={profile.fullName}
        username={profile.username}
        bio={profile.bio}
        location={profile.location}
        completedCount={profile.reputation.completedCount}
        reliability={profile.reputation.reliability}
        verified={profile.verified}
      />

      {viewMode === "social" && (
        <div
          className="surface-card mb-6 rounded-2xl p-6 max-w-xl"
          style={{ borderColor: "var(--card-hover-border)", background: "linear-gradient(135deg, var(--bg-surface-elevated), var(--card-hover-glow))" }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-text)" }}>
            OpenGraph Social Preview · kinora.app/u/{profile.username}
          </p>
          <h2 className="mt-2 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            {profile.fullName} — Verified Builder
          </h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
            {rep.completedCount} verified collaborations · {rep.reliability}% reliability · {profile.skillsOffered.slice(0, 3).map((s) => s.skillName).join(" · ")}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div id="pf-overview" className="scroll-mt-28">
          <SpotlightCard className="p-6">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${profile.accentGradient} text-lg font-semibold text-white`}
              >
                {profile.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
                    {profile.fullName}
                  </h2>
                  {profile.verified && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                  <MapPin className="h-3.5 w-3.5" /> {profile.location} ·{" "}
                  {rep.completedCount} verified collaborations
                </p>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {profile.bio}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <TrustBadges
                completedCount={rep.completedCount}
                reliability={rep.reliability}
                verified={profile.verified}
              />
            </div>
          </SpotlightCard>
          </div>

          <div id="pf-heatmap" className="scroll-mt-28">
            <SwapActivityHeatmap seedName={profile.username} totalSwaps={rep.completedCount} />
          </div>

          <div id="pf-proof" className="scroll-mt-28">
          <SpotlightCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="h-4 w-4 text-emerald-500" />
              <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Verified proof of work
              </h3>
            </div>
            <div className="space-y-3">
              {PROOF_RECORDS.map((pr) => (
                <div
                  key={pr.id}
                  className="rounded-xl border p-4"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface-elevated)",
                  }}
                >
                  <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {pr.title}
                  </p>
                  <p className="mt-1 text-xs text-emerald-500">{pr.verifiedBy}</p>
                  <div
                    className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span>{pr.skills.join(" · ")}</span>
                    <span>{pr.completedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
          </div>
        </div>

        <div id="pf-skills" className="lg:col-span-5 space-y-6 scroll-mt-28">
          <KineticProofCard
            fullName={profile.fullName}
            username={profile.username}
            completedCount={rep.completedCount}
            reliability={rep.reliability}
            topSkill={profile.skillsOffered[0]?.skillName ?? "Builder"}
          />

          <DeliverableGallery />

          <SpotlightCard className="p-6">
            <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
              5-axis reputation
            </h3>
            <div className="space-y-4">
              {axes.map((a, idx) => (
                <div key={a.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span style={{ color: "var(--text-secondary)" }}>{a.label}</span>
                    <span className="tabular-nums font-medium" style={{ color: "var(--text-primary)" }}>
                      {a.value}/100
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full rounded-full overflow-hidden"
                    style={{ backgroundColor: "var(--ring-track)" }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${a.value}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.08, ease: EASE_LUXURY }}
                      className={`h-full rounded-full ${a.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>
              Skills offered
            </h3>
            <div className="flex flex-wrap gap-2 mb-5">
              {profile.skillsOffered.map((s) => (
                <span
                  key={s.id}
                  className="rounded-full border px-3 py-1 text-xs font-medium"
                  style={{
                    borderColor: "var(--accent)",
                    color: "var(--accent-text)",
                    backgroundColor: "var(--bg-surface-elevated)",
                  }}
                >
                  {s.skillName}
                </span>
              ))}
            </div>
            <Link
              href="/discover"
              className="inline-flex w-full items-center justify-center rounded-full border py-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)] no-print"
              style={{
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            >
              Propose a skill exchange
            </Link>
            <a
              href={`/api/v1/credentials/${profile.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex w-full items-center justify-center rounded-full border py-2 text-[11px] font-medium transition-colors hover:bg-[var(--bg-hover)] no-print"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              Verify Open Badge (JSON-LD)
            </a>
          </SpotlightCard>

          <div className="no-print space-y-5">
            <HolographicProofCard
              fullName={profile.fullName}
              username={profile.username}
              completedCount={profile.reputation.completedCount}
              reliability={profile.reputation.reliability}
            />
            <PortfolioEmbedCard
              username={profile.username}
              fullName={profile.fullName}
              completedCount={profile.reputation.completedCount}
            />
          </div>
        </div>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={shareUrl}
        title={`Share ${profile.fullName}'s proof portfolio`}
        subtitle="Send this verified skill portfolio to recruiters, founders, or collaborators."
        shareText={`Check out ${profile.fullName}'s verified proof-of-work portfolio on KINORA:`}
      />
    </AppShell>
  );
}
