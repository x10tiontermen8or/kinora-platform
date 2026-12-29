# API Auth & Error Contract

All `/api/v1/*` routes return JSON with `Cache-Control: no-store`. Validation failures return `400`, missing auth/cron secrets return `401`, and public discovery endpoints (`/api/v1/health`, `/api/v1/flags`, `/api/v1/opportunities/search`, `/api/v1/cycles/detect`) return `200`.
