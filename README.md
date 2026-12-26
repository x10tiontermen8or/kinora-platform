# KINORA *(working codename)*

I'm building a modern ecosystem where people exchange skills directly, trade with credits, team up on real missions, and earn verifiable proof of work.

Right now the codebase uses **KINORA** as a temporary codename stored in one single place: [`packages/config/src/index.ts`](packages/config/src/index.ts). When I lock in the final brand name, renaming the web app, Android app, and docs takes one edit.

## What's inside
- **`apps/web`** — Next.js + TypeScript + Tailwind CSS v4 + Framer Motion dark-mode web app (Landing, Discover/SmartMatch, Exchanges, Missions Kanban, Wallet & Ledger, Profile & Proof)
- **`apps/mobile`** — Expo Android starter shell reusing the shared packages
- **`packages/*`** — Shared `config`, `types`, `validation` (Zod), and `matching` engine (including 3-way circular swap detection)
- **`supabase/`** — Full PostgreSQL schema, Row Level Security policies, atomic `transfer_credits()` ledger function, and skill catalog seed
- **`docs/`** — Architecture and database notes

## Running it locally
```bash
pnpm install
pnpm dev:web
```

For the Android starter shell (with Expo Go on your phone):
```bash
pnpm dev:mobile
```

## Next up
- Connect my live Supabase project and swap the sample data layer to real auth & queries
- Finish mobile screen parity with the web flows
- Launch a focused beta community and tune SmartMatch weights from real completion data
