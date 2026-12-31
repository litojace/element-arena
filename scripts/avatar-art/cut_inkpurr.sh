#!/usr/bin/env bash
# Cut Inkpurr, the cat in the ink pot, out of the game for its avatars
# (paint.py): one whole picture a pose, since its ink and its porcelain are
# modeled and lit already. The visual harness is up on VISUAL_PORT; a few
# minutes, all three at once. From the repo root:
#   bash scripts/avatar-art/cut_inkpurr.sh <cutouts>
set -euo pipefail
folder=${1:?"Usage: cut_inkpurr.sh <cutouts>"}

# The rig's cue, and the drawn view and chapter it shows with its face: only
# these pieces are painted, or it takes a quarter of an hour. The light round
# its moon is left out: the painting has its own.
piece() {
  mkdir -p "$folder/$1"
  npx tsx scripts/boss-redesign/cutout.ts "$folder/$1/00-whole.png" \
    gloomshade pot "$2" "$3"
}
# His tail apart, held up: the picture brings it in close behind his ear, so
# his face can fill the round frame and the moon still be whole in it.
cut() {
  local avatar=$1 cue=$2 v=$3 phase=$4 eyes=$5 mouth=$6
  piece "$avatar-tail" "$cue" "^(tail_$v|bead|drop)\$"
  piece "$avatar" "$cue" \
    "^((body|lid)_$v|(ear|whisker)_${v}_[LR]|arm_${v}_[LR]_(rest|up)_0|eyes_${v}_$eyes|mouth_${v}_$mouth|pot_${v}_$phase|boil_${v}_${phase}[ab]|spot.*|puddle)\$"
}
# At home, very pleased with itself.
cut 21 '{"angle":0.7854,"clock":1.2,"pose":{"tail":2}}' 1 1 idle smirk & pleased=$!
# Laughing at whoever guessed wrong.
cut 47 '{"angle":1.5708,"clock":1.2,"pose":{"mouth":"grin","tail":2}}' 0 1 idle grin & laughing=$!
# Boiling over, a paw up.
cut 73 '{"angle":0.7854,"clock":1.2,"phase":2,"pose":{"ar":"up","mouth":"grin","look":"idle","tail":2.3}}' 1 2 idle grin & boiling=$!
wait "$pleased"
wait "$laughing"
wait "$boiling"
