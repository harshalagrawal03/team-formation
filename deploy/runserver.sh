#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SERVER="$ROOT/server"

cd "$SERVER"
mkdir -p data
export PORT="${PORT:-3002}"

echo "Starting team-formation API on port $PORT"
exec node index.js
