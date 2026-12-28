"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Lock, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

const HUBS = [
  { id: "w1", name: "IIT Bombay Maker Lab", kind: "Campus Cohort", members: 120, mentors: 14 },
  { id: "w2", name: "Bengaluru Founders Circle", kind: "Startup Collective", members: 84, mentors: 9 },
  { id: "w3", name: "Design Systems Fellowship", kind: "Private Guild", members: 48, mentors: 6 },
];

export default function WorkspacesPage() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [requested, setRequested] = useState<string[]>([]);

  return (
    <AppShell
      eyebrow="Private Workspaces · B2B"
      title="Dedicated hubs for colleges, clubs & startups."
      subtitle="Run private skill-swap cohorts, track mentor hours, and verify student/team deliverables inside one branded portal."
      action={
        <Badge tone="accent">
          <Lock className="h-3 w-3" /> Cohort Beta
        </Badge>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-8">
        {HUBS.map((h) => {
          const joined = requested.includes(h.id);
          return (
            <div key={h.id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <Badge>{h.kind}</Badge>
                <h2 className="mt-3 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  {h.name}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                  <Users className="h-3.5 w-3.5" /> {h.members} members · {h.mentors} mentors
                </p>
              </div>
              <Button
                variant={joined ? "secondary" : "primary"}
                onClick={() => {
                  setRequested((p) => (p.includes(h.id) ? p : [...p, h.id]));
                  toast(`Access request sent for ${h.name}!`, "success");
                }}
              >
                {joined ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Requested
                  </>
                ) : (
                  "Request access"
                )}
              </Button>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          toast(`Created workspace waitlist request for "${name.trim()}"!`, "success");
          setName("");
        }}
        className="surface-card rounded-2xl p-6 max-w-xl space-y-3"
      >
        <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Building2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Launch a private workspace for your college or startup
        </h3>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. NIT Surathkal Robotics Club"
          className="w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none focus:border-[var(--accent)]"
          style={{
            borderColor: "var(--border-default)",
            backgroundColor: "var(--bg-input)",
            color: "var(--text-primary)",
          }}
        />
        <Button type="submit">Request workspace</Button>
      </form>
    </AppShell>
  );
}
