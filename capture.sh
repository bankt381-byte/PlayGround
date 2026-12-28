#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
START=$(date +%s%N)
trap 'echo "[timing] capture.sh $(awk "BEGIN {print (($(( $(date +%s%N) - START )))/1000000000)}")s" >&2' EXIT

: "${CAPTURE_URL:?Set CAPTURE_URL}" "${CAPTURE_DIR:?Set CAPTURE_DIR}"
export CAPTURE_URL CAPTURE_DIR
exec /usr/bin/time -p node "${RUNTIME_DIR:?}/scripts/default-capture.mjs"
