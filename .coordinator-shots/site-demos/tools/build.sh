#!/usr/bin/env bash
# Copies the game's pictures each demo uses into <demo>/assets, with the shared
# tokens and facts. Run from the repo root after gen-facts.ts:
#   bash .coordinator-shots/site-demos/tools/build.sh
set -euo pipefail
D=.coordinator-shots/site-demos
I=apps/site/img
for demo in cinematic sticker roster store; do
  A=$D/$demo/assets
  rm -rf "$A"; mkdir -p "$A/creatures" "$A/bosses"
  cp $I/wordmark-ribbon.svg $I/creatures/*.svg "$A/" 2>/dev/null || true
  mv "$A"/*.svg "$A/creatures/" && mv "$A/creatures/wordmark-ribbon.svg" "$A/"
  cp $I/bosses/*.webp "$A/bosses/"
  cp $I/hero-dusk-1536.webp $I/gallery/duel-corsairs-1536.webp \
     $I/gallery/ffa-ember-forge-1536.webp $I/gallery/rest-sky-harbour-960.webp \
     $I/modes/duels-960.webp $I/modes/teams-960.webp $I/modes/ffa-960.webp \
     $I/modes/spire-960.webp $I/raids/emberwing-fight-960.webp \
     $I/plaza/fountain-1280.webp $I/shots/2-duel-1280.webp \
     $I/shots/phone-raid-1280.webp $I/shots/phone-plaza-1280.webp $I/shots/phone-teams-1280.webp "$A/"
  cp apps/site/icon-192.png "$A/"
  cp $D/shared/tokens.css $D/shared/facts.js "$A/"
done
echo "assets copied: $(du -sh $D/cinematic/assets | cut -f1) per demo"
