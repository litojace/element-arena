#!/bin/bash
# Makes a Reel from its entry in reels.ts, start to finish, on whatever game is
# checked out (README.md here): the same round, camera, sound and voice.
#
#   REEL_OUT=<folder> scripts/instagram/moment-reels/make.sh <reel> [draft]
#
# `draft` cuts one film to judge (Instagram, with its voice); without it all
# four. The voice's take must be in $REEL_OUT/voice/.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export REEL=${1:?make: which Reel?} REEL_OUT=${REEL_OUT:?make: set REEL_OUT to a folder outside the repo}
how=${2:-final}
here=scripts/instagram/moment-reels
raw=$REEL_OUT/raw
logs=$REEL_OUT/logs
mkdir -p "$raw" "$logs"

played() { # <spec> <log>: runs one spec of this folder's
  npx playwright test --config $here/playwright.config.ts "$1" --trace off \
    --output "$REEL_OUT/results/$REEL-$2" >"$logs/$REEL-$2.log" 2>&1 ||
    { echo "make: $REEL: $1 failed, see $logs/$REEL-$2.log" >&2; return 1; }
}

npx tsx $here/dump.ts "$REEL"
if ! curl -s -o /dev/null --noproxy '*' http://127.0.0.1:4179/; then
  npx vite --config tests/visual/vite.config.ts >"$logs/vite.log" 2>&1 &
  server=$!
  trap 'kill $server' EXIT
  until curl -s -o /dev/null --noproxy '*' http://127.0.0.1:4179/; do sleep 1; done
fi
played sound.spec.ts sound

# Two halves at once: a part plays the fight up to its own start first.
rm -f "$raw/$REEL"-[12].mp4
PART=1/2 played record.spec.ts part-1 & first=$!
PART=2/2 played record.spec.ts part-2 & second=$!
wait $first
wait $second
printf "file '$REEL-%d.mp4'\n" 1 2 >"$raw/$REEL.txt"
ffmpeg -v error -y -f concat -i "$raw/$REEL.txt" -c copy "$raw/$REEL.mp4"

stores="instagram tiktok"
[ "$how" = draft ] && stores=instagram
for store in $stores; do
  npx tsx $here/draw.ts "$REEL" "$store"
  npx tsx $here/cut.ts "$REEL" "$store"
  [ "$how" = draft ] || npx tsx $here/cut.ts "$REEL" "$store" plain
done
