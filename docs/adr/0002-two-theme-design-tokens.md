# ADR 0002: Two-Theme Design Token System

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Restricts the UI strictly to `light` and `dark` themes with one primary brand color (`#FF6600`), orange hover depth glow in Dark mode, and soft purple hover depth glow in Light mode.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
