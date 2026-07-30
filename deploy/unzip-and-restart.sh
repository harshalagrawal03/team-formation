#!/usr/bin/env bash
set -euo pipefail

# Unzip team-formation-deploy.zip into this folder, install server deps, restart service.

ROOT="$(cd "$(dirname "$0")" && pwd)"
ZIP="$ROOT/team-formation-deploy.zip"
TMP="$ROOT/.team-formation-deploy-tmp"

cd "$ROOT"

if [[ ! -f "$ZIP" ]]; then
  echo "Missing: $ZIP"
  echo "Upload team-formation-deploy.zip into this folder first."
  exit 1
fi

echo "1/3 Unpacking $ZIP ..."
rm -rf "$TMP"
mkdir -p "$TMP"
unzip -o -q "$ZIP" -d "$TMP"

SRC="$TMP/team-formation-deploy"
if [[ ! -d "$SRC" ]]; then
  SRC="$TMP"
fi

echo "   Copying into $ROOT ..."
# --delete removes old Next.js leftovers; keep counter + server node_modules
rsync -a --delete \
  --exclude 'server/data' \
  --exclude 'server/node_modules' \
  --exclude 'team-formation-deploy.zip' \
  --exclude '.team-formation-deploy-tmp' \
  "$SRC"/ "$ROOT"/
chmod +x "$ROOT/runserver.sh" "$ROOT/unzip-and-restart.sh" 2>/dev/null || true
rm -rf "$TMP"

echo "2/3 Installing server dependencies ..."
cd "$ROOT/server"
npm install --omit=dev

echo "3/3 Restarting team-formation service ..."
sudo systemctl restart team-formation
sudo systemctl --no-pager --full status team-formation || true

echo ""
echo "Done. Disk:"
du -sh "$ROOT" || true
echo "  Health: curl -s http://127.0.0.1:3002/health"
echo "  App:    https://holi.korangle.com/team-formation/"
