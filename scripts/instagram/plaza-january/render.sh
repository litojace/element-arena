#!/bin/bash
# Renders one of the Plaza Reels again, whole: its part of the Plaza painted
# large (once), the film, the song, both cuts, the cover and
# the story picture.
#
#   PW_CHROMIUM=<chrome> scripts/instagram/plaza-january/render.sh lights|photo
set -euo pipefail
reel=$1
here=scripts/instagram/plaza-january
out=${REEL_OUT:-instagram-clips/plaza-january}
playwright="npx playwright test --config $here/playwright.config.ts --trace off"
[ -f "$out/large/index.json" ] || $playwright large/paint
SCENES=$reel $playwright film
npx tsx $here/song.ts "$reel"
for store in instagram tiktok; do npx tsx $here/edit.ts "$reel" $store; done
for kind in cover story; do npx tsx $here/picture.ts "$reel" $kind; done
