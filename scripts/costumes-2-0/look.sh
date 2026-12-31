#!/bin/sh
# One costume, whole and close up, for judging while drawing.
#   scripts/costumes-2-0/look.sh <outDir> <champion>
npx tsx scripts/costumes-2-0/before-after.ts "$1/$2.png" "$2" "-8 -22 216 214" 640 0 &
npx tsx scripts/costumes-2-0/before-after.ts "$1/$2-close.png" "$2" "40 112 120 66" 650 0 &
wait
