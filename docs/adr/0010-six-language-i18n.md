# ADR 0010: Strict 6-Language i18n Coverage

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Ships `en`, `hi`, `ta`, `te`, `mr`, and `bn` dictionaries verified against the `100`-key English baseline via `node scripts/i18n/check_keys.mjs --strict` in CI.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
