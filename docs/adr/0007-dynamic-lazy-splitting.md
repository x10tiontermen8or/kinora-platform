# ADR 0007: Route-Level Dynamic Lazy Splitting

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Heavy Canvas, orbital, and 3D showcase components load via `next/dynamic(..., { ssr: false })` to keep `/` initial First Load JS lean (~`11.8 kB` route chunk, `103 kB` shared).

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
