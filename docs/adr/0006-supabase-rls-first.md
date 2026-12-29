# ADR 0006: Row Level Security Everywhere

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Every table in `public` enables Postgres RLS with indexed foreign keys and explicit per-operation policies. `service_role` never ships to client bundles.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
