#!/usr/bin/env bash
# Every picture of Fawnfare's design, in order: the sheets and lineups (no
# server), then the game scenes and the boards (the visual harness). Writes
# PNGs to $1 (default fawnfare-shots/); to-webp.py turns the ones the docs
# keep into docs/story/fawnfare/*.webp.
#
#   bash scripts/story/fawnfare/make-all.sh <outDir>
set -euo pipefail
OUT="${1:-fawnfare-shots}"
mkdir -p "$OUT"
export PW_CHROMIUM="${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}"
export FAWN_OUT="$OUT" FAWN_SHEETS="$OUT"
npx tsx scripts/story/fawnfare/sheet.ts "$OUT"
for view in down left up; do
  npx tsx scripts/story/fawnfare/lineup.ts "$OUT/lineup-$view.png" "$view" 1.5
done
CONFIG=scripts/story/fawnfare/scenes/playwright.config.ts
npx playwright test --config "$CONFIG" court.spec.ts plaza.spec.ts comic.spec.ts --trace off
npx playwright test --config "$CONFIG" boards.spec.ts --trace off
