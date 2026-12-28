#!/usr/bin/env bash
# Cut Snoozaku, the moon, out of the game for its avatars (paint.py): one whole
# picture a pose, since it is modeled and lit in one piece. The visual harness is
# up on VISUAL_PORT; a few minutes, all three at once. From the repo root:
#   bash scripts/avatar-art/cut_snoozaku.sh <cutouts>
set -euo pipefail
folder=${1:?"Usage: cut_snoozaku.sh <cutouts>"}

# The rig's cue, and the drawn view it shows with its face and its net: only
# these pieces are painted, or it takes the better part of an hour.
cut() {
  local avatar=$1 cue=$2 v=$3 eyes=$4 mouth=$5 net=$6
  mkdir -p "$folder/$avatar"
  npx tsx scripts/boss-redesign/cutout.ts "$folder/$avatar/00-whole.png" \
    somnara moon "$cue" \
    "^(cloud[BF]_${v}_calm|moon_$v|eyes_${v}_$eyes|mouth_${v}_$mouth|net_${v}_(far|near)_$net|(fish|sheep|boat)_$v|cap_${v}_hanging|bob|lamp_$v)\$"
}
cut 22 '{"angle":0.7854}' 1 asleep smile 1 & asleep=$!
cut 48 '{"angle":1.5708,"phase":2}' 0 peek pout 2 & peeking=$!
cut 74 '{"angle":0.7854,"exposed":true}' 1 wide o 1 & awake=$!
wait "$asleep"
wait "$peeking"
wait "$awake"
