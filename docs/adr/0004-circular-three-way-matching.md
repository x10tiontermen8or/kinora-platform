# ADR 0004: 3-Way Circular SmartMatch Engine

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Ranks builders by weighted complementarity (`0.35` skills, `0.25` goals, `0.20` availability, `0.10` experience, `0.10` trust) and detects A→B→C→A swap loops requiring unanimous acceptance.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
