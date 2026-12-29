"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, Layers, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Card3DPopOut } from "@/components/Card3DPopOut";
import { Carousel3DRing } from "@/components/Carousel3DRing";
import { CubeSpinner3D } from "@/components/CubeSpinner3D";
import { DepthModal3D } from "@/components/DepthModal3D";
import { ExtrudedHeroTitle } from "@/components/ExtrudedHeroTitle";
import { FlipCard3D } from "@/components/FlipCard3D";
import { PortalBurstCard } from "@/components/PortalBurstCard";
import { TiltStack3D } from "@/components/TiltStack3D";

const FLIP_CARDS = [
  {
    frontTitle: "Zero Cash Credits",
    frontSub: "Tap to flip rulebook",
    backTitle: "Immutable Postgres RPC",
    backBody: "Every skill credit mints and settles atomically inside server RPCs with idempotency protection.",
    icon: Zap,
  },
  {
    frontTitle: "3-Way Circular Loops",
    frontSub: "Tap to see match math",
    backTitle: "SmartMatch Graph",
    backBody: "If A teaches B, B teaches C, and C teaches A — everyone swaps smoothly with zero deadlocks.",
    icon: Layers,
  },
  {
    frontTitle: "Verified Proof Escrow",
    frontSub: "Tap to inspect payout",
    backTitle: "INR Milestone Protection",
    backBody: "Paid gigs stay separate from credits with live GitHub/Figma verification and 5% flat fee.",
    icon: ShieldCheck,
  },
];

/**
 * Flagship Interactive 3D Lab assembling cube, carousel ring, isometric exploding stack,
 * flip cards, pop-out breakout frame, and zoom-tilt 3D modal on the landing page.
 */
export function StudioShowcase3D() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section id="studio-3d" className="mx-auto max-w-6xl px-4 py-16 space-y-10">
      <ExtrudedHeroTitle
        kicker="Spatial 3D Engine"
        title="Built to pop off the"
        highlight="screen."
        subtitle="Drag the 6-face cube, cycle the cylindrical builder ring, explode the 4-layer architecture stack, flip rule cards in 180° 3D, or launch the depth modal."
      />

      {/* Row 1: Cube + Carousel Ring */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <CubeSpinner3D />
        <Carousel3DRing />
      </div>

      {/* Row 2: Isometric Exploding Stack + Pop-Out Breakout Portal Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7">
          <TiltStack3D />
        </div>
        <div className="lg:col-span-5 flex flex-col justify-center">
          <PortalBurstCard
            floatingBadge={
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 text-white shadow-2xl"
                style={{
                  borderColor: "rgba(255,255,255,0.45)",
                  background: "linear-gradient(135deg, #ff6600 0%, #7c3aed 100%)",
                }}
              >
                <Box className="h-7 w-7" />
              </div>
            }
          >
            <div className="text-center space-y-3">
              <p className="editorial-kicker" style={{ color: "var(--accent-text)" }}>
                Pop-Out Depth Modal
              </p>
              <h3 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                Hover to break the card edge.
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                Every 3D interaction runs off GPU transforms, respects reduced motion, and shifts seamlessly between dark orange &amp; light purple depth glow.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold cursor-pointer hover:opacity-90"
                style={{
                  backgroundColor: "var(--btn-primary-bg)",
                  color: "var(--btn-primary-text)",
                }}
              >
                <Sparkles className="h-3.5 w-3.5" /> Launch 3D Modal
              </button>
            </div>
          </PortalBurstCard>
        </div>
      </div>

      {/* Row 3: 3D Flip Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {FLIP_CARDS.map((c) => {
          const Icon = c.icon;
          return (
            <FlipCard3D
              key={c.frontTitle}
              heightClass="h-48"
              label={`Flip ${c.frontTitle}`}
              front={
                <div>
                  <div
                    className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                    {c.frontTitle}
                  </h3>
                  <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                    {c.frontSub}
                  </p>
                </div>
              }
              back={
                <div>
                  <p className="editorial-kicker" style={{ color: "var(--accent-text)" }}>
                    Under the hood
                  </p>
                  <h3 className="mt-1 text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                    {c.backTitle}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {c.backBody}
                  </p>
                </div>
              }
            />
          );
        })}
      </div>

      {/* Portaled 3D Zoom-Tilt Modal */}
      <DepthModal3D
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Spatial 3D Preview"
      >
        <Card3DPopOut
          maxTilt={10}
          popOutHeader={
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
              style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
            >
              <Sparkles className="h-3 w-3" /> Live GPU Transform
            </span>
          }
        >
          <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Tilt anywhere inside this card.
          </p>
          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            All 20 spatial 3D components work across Light (purple depth glow) &amp; Dark (orange depth glow) themes with zero WebGL bloat and instant Escape dismissal.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/discover"
              onClick={() => setModalOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
            >
              Try 3D Skill Globe <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
            >
              Close
            </button>
          </div>
        </Card3DPopOut>
      </DepthModal3D>
    </section>
  );
}
