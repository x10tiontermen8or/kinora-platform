# Security Policy

## Reporting a Vulnerability
Please report security issues privately through GitHub Security Advisories on this repository instead of opening a public issue.

## Core Security Guarantees
- Row Level Security is enabled on all `public` Postgres tables.
- Non-cash skill credits are strictly separated from INR paid milestone escrow.
- `SUPABASE_SERVICE_ROLE_KEY` and provider secrets are server-only and never shipped to client bundles.
- Live Session Rooms never record or persist video/audio streams.
