#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEPLOY="$ROOT/team-formation-deploy"
DEPLOY_DIR="$ROOT/deploy"

cd "$ROOT"

echo "Building client (base /team-formation/)..."
npm run build -w client

echo "Assembling $DEPLOY..."
rm -rf "$DEPLOY"
mkdir -p "$DEPLOY/web" "$DEPLOY/server"

cp -R client/dist/* "$DEPLOY/web/"
cp server/*.js "$DEPLOY/server/"
cp server/package.json "$DEPLOY/server/"

cp "$DEPLOY_DIR/runserver.sh" "$DEPLOY/"
cp "$DEPLOY_DIR/unzip-and-restart.sh" "$DEPLOY/"
cp "$DEPLOY_DIR/nginx-team-formation.conf" "$DEPLOY/"
cp "$DEPLOY_DIR/INSTALL.md" "$DEPLOY/"
chmod +x "$DEPLOY/runserver.sh" "$DEPLOY/unzip-and-restart.sh"

ZIP="$ROOT/team-formation-deploy.zip"
rm -f "$ZIP"
(cd "$ROOT" && zip -rq "$ZIP" team-formation-deploy)

echo ""
echo "Deploy package ready:"
echo "  folder: $DEPLOY ($(du -sh "$DEPLOY" | awk '{print $1}'))"
echo "  zip:    $ZIP ($(du -sh "$ZIP" | awk '{print $1}'))"
echo ""
echo "Upload team-formation-deploy.zip to ~/korangle-holi/team-formation/"
echo "Then run: ./unzip-and-restart.sh"
