"use client";

import React, { useState } from "react";
import { Award, Calendar, CheckCircle2, Trophy, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

const BOUNTIES = [
  {
    id: "b1",
    sponsor: "Kinetix Labs",
    title: "Open-Source ESP32 Telemetry Dashboard",
    prize: "₹50,000 Pool",
    deadline: "Jan 18",
    teamSize: "3–4 builders",
    skills: ["Arduino & IoT", "Frontend Dev", "UI/UX Design"],
  },
  {
    id: "b2",
    sponsor: "Orbit Tools",
    title: "AI Accessibility Auditor Chrome Extension",
    prize: "₹35,000 Pool",
    deadline: "Jan 25",
    teamSize: "2–3 builders",
    skills: ["Frontend Dev", "Python & AI"],
  },
  {
    id: "b3",
    sponsor: "Maker Guild India",
    title: "Campus Energy Monitor Firmware + CAD",
    prize: "₹40,000 Pool",
    deadline: "Feb 02",
    teamSize: "3–4 builders",
    skills: ["PCB Design", "3D CAD", "Arduino & IoT"],
  },
];

export default function BountiesPage() {
  const { toast } = useToast();
  const [registered, setRegistered] = useState<string[]>([]);

  return (
    <AppShell
      eyebrow="Sponsored Bounties"
      title="Hack real startup problems. Split real rewards."
      subtitle="Companies fund escrow prize pools; KINORA assembles balanced teams and distributes milestone splits transparently."
      action={
        <Badge tone="success">
          <Trophy className="h-3 w-3" /> ₹1.25L Live Pools
        </Badge>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {BOUNTIES.map((b) => {
          const joined = registered.includes(b.id);
          return (
            <article key={b.id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="accent">
                    <Award className="h-3 w-3" /> {b.prize}
                  </Badge>
                  <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {b.sponsor}
                  </span>
                </div>
                <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  {b.title}
                </h2>
                <p className="flex items-center gap-3 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Due {b.deadline}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" /> {b.teamSize}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {b.skills.map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
              </div>

              <Button
                variant={joined ? "secondary" : "primary"}
                onClick={() => {
                  setRegistered((p) => (p.includes(b.id) ? p : [...p, b.id]));
                  toast(`Registered interest for "${b.title}"!`, "success");
                }}
              >
                {joined ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Registered
                  </>
                ) : (
                  "Form team & enter"
                )}
              </Button>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
