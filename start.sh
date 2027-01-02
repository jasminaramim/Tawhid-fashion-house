#!/bin/bash
set -e

export PATH="/usr/local/apps/nodejs/bin:$PATH"
cd "$(dirname "$0")"

if [ ! -d "node_modules" ] || [ ! -d "node_modules/tsx" ]; then
  echo "[start.sh] Installing npm dependencies..." >> app.log 2>&1
  npm install --no-audit --no-fund >> app.log 2>&1
fi

if [ ! -f "dist/index.html" ]; then
  echo "[start.sh] Building frontend dist/..." >> app.log 2>&1
  npm run build >> app.log 2>&1
fi

echo "[start.sh] Starting server.ts on PORT=${PORT:-3000}..." >> app.log 2>&1
exec npx tsx server.ts
