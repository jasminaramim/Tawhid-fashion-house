#!/bin/bash
set -e

export PATH="/usr/local/apps/nodejs22/bin:$PATH"
cd "$(dirname "$0")"

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] [start.sh] Boot starting in $(pwd)" >> server.log 2>&1

if [ ! -d "node_modules" ] || [ ! -d "node_modules/tsx" ]; then
  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] [start.sh] Installing npm dependencies..." >> server.log 2>&1
  npm install --no-audit --no-fund >> server.log 2>&1
fi

if [ ! -f "dist/index.html" ]; then
  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] [start.sh] Building frontend dist/..." >> server.log 2>&1
  npm run build >> server.log 2>&1
fi

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] [start.sh] Exec npx tsx server.ts (PORT=${PORT:-3000})" >> server.log 2>&1
exec npx tsx server.ts >> server.log 2>&1
