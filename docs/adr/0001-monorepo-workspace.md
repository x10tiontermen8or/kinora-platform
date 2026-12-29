# ADR 0001: pnpm Monorepo Workspace

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Uses pnpm workspaces linking `apps/web`, `apps/mobile`, and shared `packages/{config,matching,types,validation}` so brand constants, Zod schemas, and SmartMatch logic stay single-sourced.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
