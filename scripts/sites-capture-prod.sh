#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Killing stale dev servers on 3000/3100…"
lsof -ti:3000 2>/dev/null | xargs -r kill -9 || true
lsof -ti:3100 2>/dev/null | xargs -r kill -9 || true
sleep 1

echo "Building static org previews…"
pnpm sites:smoke
pnpm sites:smoke:prod

if [[ "${SITES_CAPTURE_SKIP_BUILD:-}" != "1" ]]; then
  echo "Production Next build…"
  pnpm build
else
  echo "Skipping Next build (SITES_CAPTURE_SKIP_BUILD=1)"
fi

echo "Starting next start on :3100…"
PLAYWRIGHT_TEST=1 pnpm exec next start -p 3100 &
SERVER_PID=$!
cleanup() {
  kill "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT

for i in $(seq 1 90); do
  if curl -sf "http://127.0.0.1:3100/fi/sites" -o /dev/null; then
    echo "Server ready"
    break
  fi
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    echo "next start exited early"
    exit 1
  fi
  sleep 2
done

SITES_CAPTURE_SKIP_SERVER=1 pnpm exec playwright test -c playwright.prod.config.ts "$@"