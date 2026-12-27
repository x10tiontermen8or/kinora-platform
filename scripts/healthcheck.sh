#!/usr/bin/env bash
set -euo pipefail

echo "KINORA Workspace Health Check"
echo "-----------------------------"

required_files=(
  "package.json"
  "pnpm-workspace.yaml"
  "apps/web/package.json"
  "apps/mobile/package.json"
  "packages/config/src/index.ts"
  "packages/matching/src/index.ts"
  "supabase/seed.sql"
)

for f in "${required_files[@]}"; do
  if [[ -f "$f" ]]; then
    echo "  [OK] $f"
  else
    echo "  [MISSING] $f"
    exit 1
  fi
done

migration_count=$(find supabase/migrations -name "*.sql" | wc -l | tr -d ' ')
echo "  [OK] Supabase migrations: ${migration_count}"
echo "Health check passed."
