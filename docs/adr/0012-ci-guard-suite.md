# ADR 0012: Automated CI Verification Pipeline

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
GitHub Actions validates unit tests, strict i18n keys, Realtime channel isolation, Python syntax, TypeScript strictness, security audits, and a full Next.js production build on every push to `main`.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
