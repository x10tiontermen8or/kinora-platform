# Runbook: GitHub Proof Verification

1. Route: `POST /api/v1/proof/verify`.
2. Accepts public GitHub PRs, repositories, and Figma links.
3. Stores verified artifacts in `proof_verifications` linked to mission tasks.
4. Check `POST /api/v1/webhooks/github` delivery logs when debugging stale PR statuses.
