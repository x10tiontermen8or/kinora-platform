# Architecture — KINORA (working codename)

Modular monolith built with a TypeScript-first monorepo:

- `apps/web` — Next.js App Router, Tailwind CSS v4, Framer Motion, Lucide icons.
- `apps/mobile` — React Native + Expo Android starter sharing `@kinora/config`, `@kinora/types`, and `@kinora/matching`.
- `packages/config` — Single source of truth for brand identity, dark theme tokens, and SmartMatch weights.
- `packages/types` — Domain types across identity, SkillGraph, exchanges, missions, wallet, and reputation.
- `packages/validation` — Shared Zod schemas.
- `packages/matching` — Weighted SmartMatch scoring (`0.35C + 0.25G + 0.20A + 0.10E + 0.10T`) and 3-person circular cycle finder.
- `supabase/` — Versioned PostgreSQL migrations, RLS policies, and skill seed data.

## Core security rule
The client is never trusted to award credits, confirm someone else's completion, or promote admin/verified flags. Those transitions run server-side or via private `SECURITY DEFINER` database functions.
