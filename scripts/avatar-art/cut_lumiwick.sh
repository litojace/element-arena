#!/usr/bin/env bash
# Cut Lumiwick, the balloon that toasts marshmallows, out of the game for its
# avatars (paint.py): one whole picture a pose, since its paper, gold and fire
# are lit already. The visual harness is up on VISUAL_PORT; about two minutes a
# picture. From the repo root:
#   bash scripts/avatar-art/cut_lumiwick.sh <cutouts>
set -euo pipefail
folder=${1:?"Usage: cut_lumiwick.sh <cutouts>"}

# The rig's cue. The light round it is left out: the painting has its own.
cut() {
  mkdir -p "$folder/$1"
  npx tsx scripts/boss-redesign/cutout.ts "$folder/$1/00-whole.png" \
    emberwing balloon "$2" "^(?!halo)"
}
# Holding up its golden marshmallow to admire it: it does so between 5.3 and
# 6.1 seconds, and never with motion reduced.
cut 24 '{"angle":0.7854,"clock":5.7,"reduced":false}'
# In a rage, the marshmallow black and on fire.
cut 50 '{"angle":1.5708,"phase":3}'
# Showing off, both ribbons up.
cut 76 '{"angle":1.5708,"windKind":"ember-rain","windup":0.8}'
