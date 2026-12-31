#!/usr/bin/env bash
# Cut Tidelotl, the crab king, out of the game for its avatars (paint.py): one
# whole picture a pose, since it is modeled and lit in one piece. The visual
# harness is up on VISUAL_PORT. From the repo root:
#   bash scripts/avatar-art/cut_tidelotl.sh <cutouts>
set -euo pipefail
folder=${1:?"Usage: cut_tidelotl.sh <cutouts>"}

# The rig's cue, the drawn view it shows, and how its castle stands: only that
# view's pieces are painted. The moat stays in the game.
cut() {
  local avatar=$1 cue=$2 v=$3 castle=$4 eyes=$5 mouth=$6
  mkdir -p "$folder/$avatar"
  npx tsx scripts/boss-redesign/cutout.ts "$folder/$avatar/00-whole.png" \
    tidewyrm castle "$cue" \
    "^((body|pearl|stuck)_$v|head_${v}_$eyes|mouth_${v}_$mouth|castle_${v}_$castle|tower_._whole|cloth_.|(spade|leg|hind|upper|fore|claw|thumb)_.)\$"
}
cut 20 '{"angle":0.7854}' 1 calm idle smirk & smug=$!
cut 46 '{"angle":1.5708,"phase":3}' 0 furious furious snarl & furious=$!
cut 72 '{"angle":1.5708,"clock":5.44,"reduced":false}' 0 calm smug grin & pleased=$!
wait "$smug"
wait "$furious"
wait "$pleased"
