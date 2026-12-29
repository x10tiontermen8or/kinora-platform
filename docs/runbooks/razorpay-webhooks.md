# Runbook: Razorpay Webhook Operations

1. Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
2. Point webhooks to `POST /api/v1/webhooks/razorpay`.
3. Verify malformed JSON returns `400` and signature checks remain enforced in production.
4. Cross-check invoice math against `apps/web/src/lib/escrow-math.ts`.
