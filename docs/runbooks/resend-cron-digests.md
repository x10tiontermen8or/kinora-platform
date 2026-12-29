# Runbook: Resend Weekly Digest Cron

1. Set `RESEND_API_KEY` and `CRON_SECRET`.
2. `POST /api/v1/cron/dispatch` requires valid `CRON_SECRET` bearer auth or admin session (`401` otherwise).
3. Without `RESEND_API_KEY`, dispatches run in `DRY_RUN_LOGGED` mode safely.
