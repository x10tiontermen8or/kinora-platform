# ADR 0003: Non-Cash Credits Separate from INR Escrow

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Keeps community skill credits strictly non-cash and non-withdrawable on an immutable Postgres ledger (`transfer_credits()`), completely separate from paid INR milestone escrow (`5%` fee + `18%` GST).

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
