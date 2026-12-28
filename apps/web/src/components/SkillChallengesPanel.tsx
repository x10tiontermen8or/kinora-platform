"use client";

import React, { useState } from "react";
import { Award, CheckCircle2, Clock } from "lucide-react";
import { Badge, Button } from "./ui";
import { useToast } from "./ToastProvider";

const CHALLENGES = [
  {
    id: "ch1",
    skill: "Frontend Dev",
    title: "Build an accessible Modal with Escape & focus trap",
    minutes: 20,
    reviewers: 2,
  },
  {
    id: "ch2",
    skill: "UI/UX Design",
    title: "Redesign a cluttered onboarding step into 1 clear card",
    minutes: 25,
    reviewers: 2,
  },
  {
    id: "ch3",
    skill: "Arduino & IoT",
    title: "Write non-blocking millis() blink & button debounce code",
    minutes: 15,
    reviewers: 2,
  },
];

export function SkillChallengesPanel() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState<string[]>([]);

  return (
    <section className="surface-card rounded-2xl p-5 mt-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Award className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Peer-Backed Verification Challenges
        </h3>
        <Badge tone="accent">No MCQs</Badge>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {CHALLENGES.map((ch) => {
          const done = submitted.includes(ch.id);
          return (
            <div
              key={ch.id}
              className="rounded-xl border p-4 flex flex-col justify-between gap-3"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <div>
                <Badge>{ch.skill}</Badge>
                <p className="mt-2 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  {ch.title}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
                  <Clock className="h-3 w-3" /> {ch.minutes}m · {ch.reviewers} peer reviewers
                </p>
              </div>
              <Button
                variant={done ? "secondary" : "primary"}
                onClick={() => {
                  if (!done) {
                    setSubmitted((p) => [...p, ch.id]);
                    toast(`Entered "${ch.skill}" challenge queue!`, "success");
                  }
                }}
              >
                {done ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Submitted
                  </>
                ) : (
                  "Start challenge"
                )}
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
