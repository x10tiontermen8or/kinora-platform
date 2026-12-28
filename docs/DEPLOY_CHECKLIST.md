# KINORA Production Cloud Deployment Checklist

This guide takes KINORA from `localhost` to a live startup beta on Vercel with zero secrets exposed to the browser.

## 1. Core Required Environment Variables (Vercel → Project Settings)
- `NEXT_PUBLIC_SUPABASE_URL` — `https://grwkqkwtuwdbcnpkgbdd.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — publishable anon key
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon key

## 2. Optional Real-Time & Integration Secrets (Server-Only)
- **LiveKit (multi-device HD WebRTC SFU):**
  - `LIVEKIT_API_KEY`
  - `LIVEKIT_API_SECRET`
  - `NEXT_PUBLIC_LIVEKIT_URL`
- **Razorpay (Paid Collaborations Escrow — separate from non-cash credits):**
  - `RAZORPAY_KEY_ID`
  - `RAZORPAY_KEY_SECRET`
  - `RAZORPAY_WEBHOOK_SECRET` (configure webhook URL: `https://<domain>/api/v1/webhooks/razorpay`)
- **GitHub Auto-Proof Webhook:**
  - `GITHUB_WEBHOOK_SECRET` (configure webhook URL: `https://<domain>/api/v1/webhooks/github`)
- **Observability:**
  - `NEXT_PUBLIC_POSTHOG_KEY`
  - `NEXT_PUBLIC_SENTRY_DSN`

## 3. Supabase Auth Redirects
Add your production Vercel domain (and custom domain) to:
- Supabase Dashboard → **Authentication → URL Configuration → Redirect URLs**:
  - `https://<your-domain>/auth/callback`
- Google Cloud Console OAuth authorized redirect URI stays pointed at:
  - `https://grwkqkwtuwdbcnpkgbdd.supabase.co/auth/v1/callback`

## 4. Verification
- Run `pnpm --filter @kinora/web typecheck`
- Run `pnpm --filter @kinora/web build`
- Smoke-test `/`, `/dashboard`, `/discover`, `/exchanges/[id]/room`, `/feed`, `/bounties`, `/workspaces`, `/community`, and `/settings`.
