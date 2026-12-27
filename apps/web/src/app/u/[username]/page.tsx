"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Award, Check, CheckCircle2, Copy, MapPin, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { TrustBadges } from "@/components/TrustBadges";
import { CANDIDATE_PROFILES, CURRENT_USER, PROOF_RECORDS } from "@/lib/mock-data";

export default function PublicPortfolioPage() {
  const params = useParams<{ username: string }>();
  const username = (params?.username ?? "gaurav").toLowerCase();
  const [copied, setCopied] = useState(false);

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

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/u/${profile.username}` : `/u/${profile.username}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  return (
    <AppShell
      eyebrow="Public Proof Portfolio"
      title={profile.fullName}
      subtitle={`kinora.app/u/${profile.username} · Living proof-of-work résumé backed by verified collaborations`}
      action={
        <div className="flex items-center gap-2 no-print">
          <button
            onClick={copyLink}
            className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#05070D] hover:bg-violet-100 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Link copied" : "Copy share link"}
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
            title="Print résumé"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <SpotlightCard className="p-6">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${profile.accentGradient} text-lg font-semibold text-white`}
              >
                {profile.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold text-white">{profile.fullName}</h2>
                  {profile.verified && <CheckCircle2 className="h-4 w-4 text-sky-400" />}
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" /> {profile.location} ·{" "}
                  {rep.completedCount} verified collaborations
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{profile.bio}</p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/[0.06]">
              <TrustBadges
                completedCount={rep.completedCount}
                reliability={rep.reliability}
                verified={profile.verified}
              />
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Verified proof of work</h3>
            </div>
            <div className="space-y-3">
              {PROOF_RECORDS.map((pr) => (
                <div
                  key={pr.id}
                  className="rounded-xl border border-white/[0.06] bg-black/25 p-4"
                >
                  <p className="text-sm font-semibold text-white">{pr.title}</p>
                  <p className="mt-1 text-xs text-emerald-300/90">{pr.verifiedBy}</p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>{pr.skills.join(" · ")}</span>
                    <span>{pr.completedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <SpotlightCard className="p-6">
            <h3 className="text-sm font-semibold text-white mb-4">5-axis reputation</h3>
            <div className="space-y-4">
              {axes.map((a, idx) => (
                <div key={a.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">{a.label}</span>
                    <span className="tabular-nums text-white font-medium">{a.value}/100</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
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
            <h3 className="text-sm font-semibold text-white mb-3">Skills offered</h3>
            <div className="flex flex-wrap gap-2 mb-5">
              {profile.skillsOffered.map((s) => (
                <span
                  key={s.id}
                  className="rounded-full border border-violet-400/25 bg-violet-500/12 px-3 py-1 text-xs text-violet-100"
                >
                  {s.skillName}
                </span>
              ))}
            </div>
            <Link
              href="/discover"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/12 py-2.5 text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white transition-colors no-print"
            >
              Propose a skill exchange
            </Link>
          </SpotlightCard>
        </div>
      </div>
    </AppShell>
  );
}
