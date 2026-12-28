#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
START=$(date +%s%N)
trap 'echo "[timing] start.sh $(awk "BEGIN {print (($(( $(date +%s%N) - START )))/1000000000)}")s" >&2' EXIT

PORT="${PORT:-3000}"
PROJECT_DIR="$(pwd)"
BUILT_DIR="$PROJECT_DIR/dist"
mkdir -p "$BUILT_DIR"
cp -f index.html game.js src.js "$BUILT_DIR/"

mkdir -p /home/runner/work/_temp/omgithub-web
cat > /home/runner/work/_temp/omgithub-web/deployment-output.json <<EOF
{"project":"$PROJECT_DIR","directory":"$BUILT_DIR"}
EOF

cd "$BUILT_DIR"
exec python3 -m http.server "$PORT" --bind 0.0.0.0
