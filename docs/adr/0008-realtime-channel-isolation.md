# ADR 0008: Unique Realtime Channel Topics via useId()

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Shared Supabase Realtime hooks append React `useId()` to channel topics so mounting multiple listeners never triggers duplicate `postgres_changes after subscribe()` crashes.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
