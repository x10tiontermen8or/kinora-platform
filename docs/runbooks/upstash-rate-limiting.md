# Runbook: Upstash Redis Rate Limiting

1. Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for distributed limiting.
2. `apps/web/src/lib/rate-limit.ts` falls back gracefully for local dev.
3. Monitor `429` spikes on `/api/v1/copilot` and `/api/v1/exchanges/requests`.
