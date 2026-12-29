# ADR 0005: Live-Only Session Room Privacy

- **Status:** Accepted
- **Scope:** KINORA Platform

## Context & Decision
WebRTC session rooms never record video or audio. Media tracks are torn down immediately on camera toggle, room exit, or host removal, with host transfer and waiting lobby controls.

## Consequences
- Keeps runtime behavior predictable, auditable, and easy to verify automatically.
- Changes that alter this contract must update the corresponding audit script and ADR.
