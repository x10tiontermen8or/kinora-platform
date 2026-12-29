"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { BRAND, PILLARS } from "@kinora/config";
import { rankMatches } from "@kinora/matching";
import {
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { AmbientBackdrop, EASE_LUXURY, FadeIn, ScoreRing, SpotlightCard } from "@/components/MotionPrimitives";
import { useI18n } from "@/components/I18nProvider";
import { Navbar } from "@/components/Navbar";
import { BorderBeamCard } from "@/components/BorderBeamCard";
import { Card3DPopOut } from "@/components/Card3DPopOut";
import { CardFanDeck } from "@/components/CardFanDeck";
import { KineticHeadline } from "@/components/KineticHeadline";
import { LandingDotNav } from "@/components/LandingDotNav";
import { LandingFaq } from "@/components/LandingFaq";
import { LiquidBlobAura } from "@/components/LiquidBlobAura";
import { LiveActivityTicker } from "@/components/LiveActivityTicker";
import { MagneticButton } from "@/components/MagneticButton";
import { ParallaxStage } from "@/components/ParallaxStage";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SiteFooter } from "@/components/SiteFooter";
import { TextScramble } from "@/components/TextScramble";
import { VelocityMarquee } from "@/components/VelocityMarquee";
import { CANDIDATE_PROFILES, CURRENT_USER } from "@/lib/mock-data";

// Lazy-split heavy Canvas & interactive showcase chunks to keep initial hero bundle lean.
const HeroParticleField = dynamic(() => import("@/components/HeroParticleField").then((m) => m.HeroParticleField), { ssr: false });
const BentoShowcase = dynamic(() => import("@/components/BentoShowcase").then((m) => m.BentoShowcase), { ssr: false });
const InteractiveBento = dynamic(() => import("@/components/InteractiveBento").then((m) => m.InteractiveBento), { ssr: false });
const OrbitalVisualizer = dynamic(() => import("@/components/OrbitalVisualizer").then((m) => m.OrbitalVisualizer), { ssr: false });
const ScrollShowcase = dynamic(() => import("@/components/ScrollShowcase").then((m) => m.ScrollShowcase), { ssr: false });
const SwapPlayground = dynamic(() => import("@/components/SwapPlayground").then((m) => m.SwapPlayground), { ssr: false });
const StudioShowcase3D = dynamic(() => import("@/components/StudioShowcase3D").then((m) => m.StudioShowcase3D), { ssr: false });
const PerspectiveScrollTunnel = dynamic(() => import("@/components/PerspectiveScrollTunnel").then((m) => m.PerspectiveScrollTunnel), { ssr: false });

const PILLAR_ICONS = [Users, Award, Briefcase];

export default function LandingPage() {
  const { t } = useI18n();
  const topMatches = useMemo(
    () => rankMatches(CURRENT_USER, CANDIDATE_PROFILES).slice(0, 3),
    [],
  );

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <ScrollProgress />
      <LandingDotNav />
      <AmbientBackdrop />
      <HeroParticleField />
      <Navbar />

      {/* HERO */}
      <section id="hero" className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 md:pt-24">
        <LiquidBlobAura className="absolute -right-24 top-0 h-[420px] w-[420px] -z-10" />
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_LUXURY }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
                color: "var(--text-secondary)",
              }}
            >
              <Sparkles className="h-3 w-3" style={{ color: "var(--accent)" }} />
              <TextScramble text="Foundation v1.0" />
              <span className="h-1 w-1 rounded-full" style={{ backgroundColor: "var(--border-default)" }} />
              <span style={{ color: "var(--text-muted)" }}>Working codename: {BRAND.name}</span>
            </motion.div>

            <KineticHeadline
              words={["Skills", "connect.", "Possibilities", "grow."]}
              accentIndex={2}
              className="text-4xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-6xl"
            />

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="mt-5"
            >
              <LiveActivityTicker />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE_LUXURY }}
              className="mt-6 max-w-lg text-[15px] leading-relaxed md:text-base"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("hero.sub")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: EASE_LUXURY }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <MagneticButton>
                <Link
                  href="/discover"
                  className="btn-sheen group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--btn-primary-bg)",
                    color: "var(--btn-primary-text)",
                  }}
                >
                  <Compass className="h-4 w-4" />
                  {t("hero.ctaPrimary")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </MagneticButton>
              <MagneticButton strength={0.16}>
                <Link
                  href="/missions"
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]"
                  style={{
                    borderColor: "var(--border-default)",
                    color: "var(--text-primary)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                >
                  {t("hero.ctaSecondary")}
                </Link>
              </MagneticButton>
            </motion.div>

            {/* Restrained proof strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.36 }}
              className="mt-10 flex flex-wrap items-center gap-6 text-xs text-slate-500"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/90" />
                Mutual completion
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-violet-300/90" />
                Immutable credit ledger
              </span>
              <span className="flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5 text-sky-300/90" />
                3-way circular matching
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.14, ease: EASE_LUXURY }}
            className="lg:col-span-6"
          >
            <OrbitalVisualizer />
          </motion.div>
        </div>
      </section>

      {/* SCROLL-DRIVEN ECOSYSTEM STORY */}
      <div id="story">
        <ScrollShowcase />
      </div>

      {/* 3D Z-AXIS DEPTH TUNNEL */}
      <PerspectiveScrollTunnel />

      {/* INTERACTIVE 3D STUDIO SHOWCASE */}
      <StudioShowcase3D />

      {/* LIVE INTERACTIVE BENTO PREVIEW */}
      <div id="interactive">
        <InteractiveBento />
      </div>

      {/* INTERACTIVE DEMO PLAYGROUND */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <FadeIn>
          <SwapPlayground />
        </FadeIn>
      </section>

      <BentoShowcase />

      {/* THREE PILLARS */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <FadeIn className="mb-10 max-w-xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: "var(--accent-text)" }}>
            Ecosystem
          </p>
          <h2 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] md:text-3xl" style={{ color: "var(--text-primary)" }}>
            Three connected layers. One clean experience.
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PILLARS.map((pillar, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <FadeIn key={pillar.id} delay={i * 0.08}>
                <SpotlightCard className="h-full p-6">
                  <div
                    className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl border"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)", color: "var(--text-primary)" }}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.7} />
                  </div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em]" style={{ color: "var(--text-muted)" }}>
                    0{i + 1} · {BRAND.name}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {pillar.summary}
                  </p>
                </SpotlightCard>
              </FadeIn>
            );
          })}
        </div>
      </section>

      {/* LIVE SMARTMATCH PREVIEW */}
      <VelocityMarquee />
      <CardFanDeck />

      <section className="mx-auto max-w-6xl px-4 py-16">
        <FadeIn className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-sky-300/90">
              SmartMatch Engine
            </p>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] md:text-3xl" style={{ color: "var(--text-primary)" }}>
              Ranked by complementarity, not guesswork.
            </h2>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200 transition-colors"
          >
            View all matches <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </FadeIn>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {topMatches.map((match, idx) => (
            <FadeIn key={match.matchId} delay={idx * 0.08}>
              <Link href="/discover" className="block h-full">
                <Card3DPopOut
                  className="h-full cursor-pointer"
                  popOutHeader={
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${match.candidate.accentGradient} text-xs font-semibold text-white shadow-lg`}
                        >
                          {match.candidate.initials}
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                            {match.candidate.fullName}
                          </p>
                          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {match.candidate.location}
                          </p>
                        </div>
                      </div>
                      <ScoreRing score={match.matchScore} size={46} strokeWidth={3.5} />
                    </div>
                  }
                >
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {match.reason}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {match.candidate.skillsOffered.map((s) => (
                      <span
                        key={s.id}
                        className="rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-medium text-violet-200"
                      >
                        {s.skillName}
                      </span>
                    ))}
                  </div>
                </Card3DPopOut>
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* MINIMAL CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-14">
        <FadeIn>
          <ParallaxStage offset={18}>
            <BorderBeamCard>
              <div className="relative overflow-hidden px-4 py-10 text-center md:px-10">
                <div className="relative z-10 mx-auto max-w-xl">
                  <h2 className="text-2xl font-semibold tracking-[-0.03em] md:text-4xl gradient-mesh-text">
                    Build your circle, one exchange at a time.
                  </h2>
                  <p className="mt-3 text-sm" style={{ color: "var(--text-secondary)" }}>
                    Sample data is live right now so you can explore every flow. Sign in anytime to sync with Supabase.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href="/discover"
                      className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      Start exploring <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/profile"
                      className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition-colors hover:bg-[var(--bg-hover)]"
                      style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                    >
                      View SkillGraph
                    </Link>
                  </div>
                </div>
              </div>
            </BorderBeamCard>
          </ParallaxStage>
        </FadeIn>
      </section>

      <LandingFaq />

      <SiteFooter />
    </div>
  );
}
