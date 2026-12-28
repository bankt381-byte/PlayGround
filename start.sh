#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
export PORT
RUNTIME_DIR="${RUNTIME_DIR:?RUNTIME_DIR must point to the worker runtime}"
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must point to worker metadata}"

run() { /usr/bin/time -p "$@"; }

run npm ci
if [[ ! -f "$PROJECT_DIR/dist/index.html" || "$PROJECT_DIR/index.html" -nt "$PROJECT_DIR/dist/index.html" || "$PROJECT_DIR/package.json" -nt "$PROJECT_DIR/dist/index.html" || "$PROJECT_DIR/package-lock.json" -nt "$PROJECT_DIR/dist/index.html" ]]; then
  run npm run build
fi

run mkdir -p "$OPENCODE_WEB_DIR"
run /usr/bin/printf '{"project":"%s","directory":"%s/dist"}\n' "$PROJECT_DIR" "$PROJECT_DIR" > "$OPENCODE_WEB_DIR/deployment-output.json"

# Keep the preview server in the foreground for the controller-owned tmux session.
run npx vite preview --host 0.0.0.0 --port "$PORT" --strictPort
