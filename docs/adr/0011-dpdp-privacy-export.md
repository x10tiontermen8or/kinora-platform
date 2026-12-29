# ADR 0011: India DPDP Data Export & Deletion Flow

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
Provides authenticated JSON export at `/api/v1/privacy/export` and logs deletion requests in `data_requests` without destructive client-side table access.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
