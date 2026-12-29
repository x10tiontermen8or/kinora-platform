# ADR 0009: Pure CSS-3D & Canvas Spatial Engine

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Implements 20 interactive 3D animations using GPU-accelerated CSS `preserve-3d` / `translateZ` / Framer Motion springs and lightweight 2D Canvas projection, avoiding heavy WebGL bundle bloat.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
