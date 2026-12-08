#!/usr/bin/env bash
# Rebuild and restart the static preview on :4317 (vite preview caches the file list at start).
set -e
cd "$(dirname "$0")/.."
pnpm run build >/dev/null 2>&1 || { pnpm run build; exit 1; }
for pid in $(netstat -ano | grep ":4317 " | grep LISTEN | awk '{print $5}' | sort -u); do
  taskkill //F //PID "$pid" >/dev/null 2>&1 || true
done
pnpm exec vite preview --port 4317 --strictPort >/dev/null 2>&1 &
sleep 4
curl -s -o /dev/null -w "preview %{http_code}\n" http://localhost:4317/ro/
