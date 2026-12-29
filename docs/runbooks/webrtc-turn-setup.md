# Runbook: WebRTC & TURN Relay Setup

1. Local LAN testing works with STUN.
2. Production NAT traversal requires `TURN_URL`, `TURN_USERNAME`, and `TURN_CREDENTIAL`.
3. Never persist media streams — room privacy is strictly live-only.
4. Verify `/api/v1/room/token` issues short-lived session tokens.
