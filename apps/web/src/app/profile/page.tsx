"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Award, CheckCircle2, Database, ExternalLink, Loader2, MapPin, Plus, Sparkles, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useI18n } from "@/components/I18nProvider";
import { AvailabilityGrid } from "@/components/AvailabilityGrid";
import { FileUploader } from "@/components/FileUploader";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { SkillRoadmap } from "@/components/SkillRoadmap";
import { MilestonesPanel } from "@/components/MilestonesPanel";
import { WeeklyDigestCard } from "@/components/WeeklyDigestCard";
import { useToast } from "@/components/ToastProvider";
import { TrustBadges } from "@/components/TrustBadges";
import { CURRENT_USER, PROOF_RECORDS } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, skillsCatalog, openAuth, refreshProfile } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();

  const [offered, setOffered] = useState<string[]>(CURRENT_USER.skillsOffered.map((s) => s.skillName));
  const [needed, setNeeded] = useState<string[]>(CURRENT_USER.skillsNeeded.map((s) => s.skillName));
  const [picking, setPicking] = useState<"OFFER" | "NEED" | null>(null);

  const [fullName, setFullName] = useState(CURRENT_USER.fullName);
  const [bio, setBio] = useState(CURRENT_USER.bio);
  const [location, setLocation] = useState(CURRENT_USER.location);
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const loadUserSkills = useCallback(async () => {
    if (!supabase || !user) return;
    const { data } = await supabase
      .from("user_skills")
      .select("direction, skills(name)")
      .eq("user_id", user.id);

    if (data) {
      const off: string[] = [];
      const nd: string[] = [];
      for (const row of data as Array<{ direction: string; skills: { name: string } | { name: string }[] | null }>) {
        const sName = Array.isArray(row.skills) ? row.skills[0]?.name : row.skills?.name;
        if (!sName) continue;
        if (row.direction === "OFFER") off.push(sName);
        else nd.push(sName);
      }
      setOffered(off);
      setNeeded(nd);
    }
  }, [supabase, user]);

  useEffect(() => {
    if (user && profile) {
      setFullName(profile.full_name);
      setBio(profile.bio ?? "");
      setLocation(profile.location ?? "");
      loadUserSkills();
    } else if (!user) {
      setFullName(CURRENT_USER.fullName);
      setBio(CURRENT_USER.bio);
      setLocation(CURRENT_USER.location);
      setOffered(CURRENT_USER.skillsOffered.map((s) => s.skillName));
      setNeeded(CURRENT_USER.skillsNeeded.map((s) => s.skillName));
    }
  }, [user, profile, loadUserSkills]);

  const handleAddSkill = async (skillName: string, direction: "OFFER" | "NEED") => {
    if (direction === "OFFER") setOffered((p) => [...p, skillName]);
    else setNeeded((p) => [...p, skillName]);
    setPicking(null);

    if (supabase && user) {
      const match = skillsCatalog.find((s) => s.name === skillName);
      if (match) {
        const { error } = await supabase.from("user_skills").insert({
          user_id: user.id,
          skill_id: match.id,
          direction,
          proficiency: 3,
        });
        if (error) {
          toast(`Could not save skill: ${error.message}`, "error");
          return;
        }
      }
    }
    toast(`Added "${skillName}" to ${direction === "OFFER" ? "offered" : "wanted"} skills.`, "success");
  };

  const handleRemoveSkill = async (skillName: string, direction: "OFFER" | "NEED") => {
    if (direction === "OFFER") setOffered((p) => p.filter((x) => x !== skillName));
    else setNeeded((p) => p.filter((x) => x !== skillName));

    if (supabase && user) {
      const match = skillsCatalog.find((s) => s.name === skillName);
      if (match) {
        await supabase
          .from("user_skills")
          .delete()
          .eq("user_id", user.id)
          .eq("skill_id", match.id)
          .eq("direction", direction);
      }
    }
    toast(`Removed "${skillName}".`, "info");
  };

  const handleSaveProfile = async () => {
    if (!supabase || !user) return;
    setSavingProfile(true);
    setSaveMsg(null);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), bio: bio.trim(), location: location.trim() })
      .eq("id", user.id);
    setSavingProfile(false);
    if (!error) {
      setSaveMsg("Saved to Supabase!");
      toast("Profile updated!", "success");
      await refreshProfile();
    } else {
      setSaveMsg(error.message);
      toast(`Profile update failed: ${error.message}`, "error");
    }
  };

  const completeness = Math.round(
    (([
      fullName.trim().length > 1,
      bio.trim().length > 8,
      location.trim().length > 1,
      offered.length > 0,
      needed.length > 0,
    ].filter(Boolean).length) /
      5) *
      100,
  );

  const rep = CURRENT_USER.reputation;
  const axes = [
    { label: "Reliability", value: rep.reliability, color: "bg-violet-400" },
    { label: "Communication", value: rep.communication, color: "bg-sky-400" },
    { label: "Skill usefulness", value: rep.skillUsefulness, color: "bg-emerald-400" },
    { label: "Task completion", value: rep.taskCompletion, color: "bg-indigo-400" },
    { label: "Collaboration", value: rep.collaboration, color: "bg-fuchsia-400" },
  ];

  const allSkillNames =
    skillsCatalog.length > 0
      ? skillsCatalog.map((s) => s.name)
      : ["UI/UX Design", "Frontend Dev", "Backend APIs", "Arduino & IoT", "Growth Marketing"];

  const availableToAdd = allSkillNames.filter((name) =>
    picking === "OFFER" ? !offered.includes(name) : !needed.includes(name),
  );

  const initials = fullName
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <AppShell
      eyebrow={t("prof.eyebrow")}
      title={fullName || "Your Profile"}
      subtitle={
        user
          ? `Connected live to Supabase · @${profile?.username ?? "loading"} · Changes persist in PostgreSQL`
          : `Preview mode · Sign in to save your real profile & SkillGraph to Supabase`
      }
      action={
        <div className="flex items-center gap-2">
          <Link
            href={`/u/${profile?.username ?? CURRENT_USER.username}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-violet-400/40 hover:text-white transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Public portfolio
          </Link>
          {!user ? (
            <button
              onClick={() => openAuth("signup")}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#05070D] hover:bg-violet-100 transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Create live account
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
              <Database className="h-3.5 w-3.5" /> Synced live
            </span>
          )}
        </div>
      }
    >
      <div className="mb-6 space-y-4">
        <SpotlightCard className="p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium" style={{ color: "var(--text-primary)" }}>
              {t("prof.completeness")}
            </span>
            <span className="tabular-nums font-semibold" style={{ color: "var(--accent-text)" }}>
              {completeness}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--ring-track)" }}>
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
              animate={{ width: `${completeness}%` }}
              transition={{ duration: 0.45, ease: EASE_LUXURY }}
            />
          </div>
        </SpotlightCard>
        <SkillRoadmap completedCount={rep.completedCount} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: bio + skill graph */}
        <div className="lg:col-span-7 space-y-6">
          <SpotlightCard className="p-6">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${CURRENT_USER.accentGradient} text-lg font-semibold text-white shadow-lg`}
              >
                {initials || "GS"}
              </div>
              <div className="flex-1 min-w-0">
                {user ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Full name"
                        className="rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                        style={{
                          borderColor: "var(--border-default)",
                          backgroundColor: "var(--bg-input)",
                          color: "var(--text-primary)",
                        }}
                      />
                      <input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Location (e.g. Bengaluru, IN)"
                        className="rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                        style={{
                          borderColor: "var(--border-default)",
                          backgroundColor: "var(--bg-input)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Short bio on what you build and want to learn..."
                      className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)] resize-none"
                      style={{
                        borderColor: "var(--border-default)",
                        backgroundColor: "var(--bg-input)",
                        color: "var(--text-primary)",
                      }}
                    />
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleSaveProfile}
                        disabled={savingProfile}
                        className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                        style={{
                          backgroundColor: "var(--btn-primary-bg)",
                          color: "var(--btn-primary-text)",
                        }}
                      >
                        {savingProfile && <Loader2 className="h-3 w-3 animate-spin" />}
                        Save profile
                      </button>
                      {saveMsg && <span className="text-xs text-emerald-500">{saveMsg}</span>}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold text-white">{fullName}</h2>
                      <CheckCircle2 className="h-4 w-4 text-sky-400" />
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5" /> {location} · {CURRENT_USER.mode.toLowerCase()}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{bio}</p>
                  </>
                )}
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-white/[0.06] space-y-4">
              <TrustBadges
                completedCount={rep.completedCount}
                reliability={rep.reliability}
                verified={CURRENT_USER.verified}
              />
              <FileUploader
                bucket="avatars"
                label="Upload profile avatar (PNG / JPG / WebP)"
                accept="image/png,image/jpeg,image/webp"
                maxSizeMb={5}
              />
            </div>
          </SpotlightCard>

          <AvailabilityGrid />

          <SpotlightCard className="p-6 space-y-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Skills I offer{" "}
                  <span className="ml-1 text-[11px] font-normal text-slate-500">
                    ({skillsCatalog.length} in live catalog)
                  </span>
                </h3>
                <button
                  onClick={() => setPicking(picking === "OFFER" ? null : "OFFER")}
                  className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {offered.length === 0 && (
                  <span className="text-xs text-slate-500">No offered skills yet — add one above!</span>
                )}
                {offered.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/25 bg-violet-500/12 px-3 py-1 text-xs text-violet-100"
                  >
                    {skill}
                    <button
                      onClick={() => handleRemoveSkill(skill, "OFFER")}
                      className="text-violet-300/70 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-white/[0.06] pt-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Skills I want to learn</h3>
                <button
                  onClick={() => setPicking(picking === "NEED" ? null : "NEED")}
                  className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {needed.length === 0 && (
                  <span className="text-xs text-slate-500">No wanted skills yet — add one above!</span>
                )}
                {needed.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs text-sky-100"
                  >
                    {skill}
                    <button
                      onClick={() => handleRemoveSkill(skill, "NEED")}
                      className="text-sky-300/70 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {picking && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/10 bg-black/30 p-3.5"
              >
                <p className="text-[11px] text-slate-400 mb-2">
                  Pick from live Supabase skill catalog ({picking === "OFFER" ? "offered" : "wanted"}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableToAdd.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleAddSkill(s, picking)}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 hover:border-violet-400/40 hover:text-white cursor-pointer"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </SpotlightCard>
        </div>

        {/* Right column: 5-axis reputation + proof of work */}
        <div className="lg:col-span-5 space-y-6">
          <MilestonesPanel completedSwaps={rep.completedCount} reliability={rep.reliability} />

          <WeeklyDigestCard
            username={profile?.username ?? CURRENT_USER.username}
            swapsCompleted={rep.completedCount}
            creditsBalance={100}
            reliability={rep.reliability}
          />

          <SpotlightCard className="p-6">
            <h3 className="text-sm font-semibold text-white mb-4">Multi-axis reputation</h3>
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
            <div className="flex items-center gap-2 mb-4">
              <Award className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Verified proof of work</h3>
            </div>
            <div className="space-y-3">
              {PROOF_RECORDS.map((pr) => (
                <div
                  key={pr.id}
                  className="rounded-xl border border-white/[0.06] bg-black/25 p-3.5"
                >
                  <p className="text-xs font-semibold text-white">{pr.title}</p>
                  <p className="mt-1 text-[11px] text-emerald-300/90">{pr.verifiedBy}</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                    <span>{pr.skills.join(" · ")}</span>
                    <span>{pr.completedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </AppShell>
  );
}
