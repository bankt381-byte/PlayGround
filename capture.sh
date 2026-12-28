#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CAPTURE_URL="${CAPTURE_URL:?CAPTURE_URL is required}"
CAPTURE_DIR="${CAPTURE_DIR:?CAPTURE_DIR is required}"
[[ "$CAPTURE_URL" == http://* || "$CAPTURE_URL" == https://* ]] || { echo 'CAPTURE_URL must be an absolute HTTP(S) URL.' >&2; exit 1; }

run() { /usr/bin/time -p "$@"; }
run mkdir -p "$CAPTURE_DIR"
session="metro-capture-$$"
opened=0
cleanup() {
  if [[ "$opened" == 1 ]]; then
    run playwright-cli -s="$session" close >"$CAPTURE_DIR/browser-close.log" 2>&1 || true
  fi
}
trap cleanup EXIT

if run playwright-cli -s="$session" open "$CAPTURE_URL" >"$CAPTURE_DIR/browser-open.log" 2>&1; then
  opened=1
else
  run cat "$CAPTURE_DIR/browser-open.log" >&2 || true
  echo 'Browser navigation failed; capture can be retried.' >&2
  exit 75
fi

# Wait for the Three.js canvas and the visible start control, not just DOM readiness.
render_check="new Promise(resolve=>{let tries=0;const check=()=>{const c=document.querySelector('canvas');const b=document.querySelector('#play');if(c&&c.width>0&&c.height>0&&b&&b.getBoundingClientRect().width>0){resolve(true);return}if(++tries>=40){resolve(false);return}setTimeout(check,250)};check()})"
if ! run playwright-cli -s="$session" eval "$render_check" >"$CAPTURE_DIR/render-check.log" 2>&1; then
  run cat "$CAPTURE_DIR/render-check.log" >&2 || true
  echo 'Browser evaluation failed; capture can be retried.' >&2
  exit 75
fi
if ! run /usr/bin/grep -q 'true' "$CAPTURE_DIR/render-check.log"; then
  run cat "$CAPTURE_DIR/render-check.log" >&2 || true
  echo 'The page loaded but its canvas/start control did not render.' >&2
  exit 1
fi

if ! run playwright-cli -s="$session" resize 1280 800 >"$CAPTURE_DIR/desktop-resize.log" 2>&1; then
  run cat "$CAPTURE_DIR/desktop-resize.log" >&2 || true
  echo 'Desktop viewport setup failed; capture can be retried.' >&2
  exit 75
fi
if ! run playwright-cli -s="$session" screenshot --filename="$CAPTURE_DIR/final-desktop.png" >"$CAPTURE_DIR/desktop-shot.log" 2>&1; then
  run cat "$CAPTURE_DIR/desktop-shot.log" >&2 || true
  echo 'Desktop screenshot capture failed; capture can be retried.' >&2
  exit 75
fi

if ! run playwright-cli -s="$session" resize 390 844 >"$CAPTURE_DIR/mobile-resize.log" 2>&1; then
  run cat "$CAPTURE_DIR/mobile-resize.log" >&2 || true
  echo 'Mobile viewport setup failed; capture can be retried.' >&2
  exit 75
fi
mobile_check="(()=>{const c=document.querySelector('canvas');const b=document.querySelector('#play');const controls=document.querySelector('.controls');return !!(c&&c.width>0&&b&&b.getBoundingClientRect().width>0&&controls&&getComputedStyle(controls).display!=='none')})()"
if ! run playwright-cli -s="$session" eval "$mobile_check" >"$CAPTURE_DIR/mobile-render-check.log" 2>&1; then
  run cat "$CAPTURE_DIR/mobile-render-check.log" >&2 || true
  echo 'Mobile browser evaluation failed; capture can be retried.' >&2
  exit 75
fi
if ! run /usr/bin/grep -q 'true' "$CAPTURE_DIR/mobile-render-check.log"; then
  run cat "$CAPTURE_DIR/mobile-render-check.log" >&2 || true
  echo 'Mobile layout did not render its canvas, start control, and touch controls.' >&2
  exit 1
fi
if ! run playwright-cli -s="$session" screenshot --filename="$CAPTURE_DIR/final-mobile.png" >"$CAPTURE_DIR/mobile-shot.log" 2>&1; then
  run cat "$CAPTURE_DIR/mobile-shot.log" >&2 || true
  echo 'Mobile screenshot capture failed; capture can be retried.' >&2
  exit 75
fi
run test -s "$CAPTURE_DIR/final-desktop.png"
run test -s "$CAPTURE_DIR/final-mobile.png"
echo "Desktop and mobile captures saved in $CAPTURE_DIR"
