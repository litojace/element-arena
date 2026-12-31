#!/usr/bin/env bash
# Cut Cragmuff out of the game for his avatars (paint.py): one whole picture a
# pose, since he is modeled and lit in one piece. The visual harness is up on
# VISUAL_PORT; about 2 minutes, all three at once. From the repo root:
#   bash scripts/avatar-art/cut_cragmuff.sh <cutouts>
set -euo pipefail
folder=${1:?"Usage: cut_cragmuff.sh <cutouts>"}

# The rig's facing (radians), and the drawn view that shows it: only that view's
# calm pieces are painted, or it takes the better part of an hour.
cut() {
  local avatar=$1 angle=$2 v=$3
  mkdir -p "$folder/$avatar"
  npx tsx scripts/boss-redesign/cutout.ts "$folder/$avatar/00-whole.png" \
    grumblecrag crowned "{\"angle\":$angle}" \
    "^(body_$v|legs4_$v|head_$v|crown_${v}_1|horns[BF]_${v}_1|ear_${v}_[LR]|tuft_$v|eyes_${v}_.*|mouth_${v}_.*)\$"
}
cut 19 3.1416 2 & left=$!
cut 45 0 2 & right=$!
cut 71 0.7854 1 & front=$!
wait "$left"
wait "$right"
wait "$front"
