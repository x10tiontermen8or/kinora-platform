# Runbook: Gemini AI Copilot Fallback

1. Configure `GEMINI_API_KEY` for live completions in `/api/v1/copilot`.
2. When unset or unreachable, the endpoint returns deterministic `TEMPLATE_FALLBACK` responses.
3. Empty payloads must return `400`.
