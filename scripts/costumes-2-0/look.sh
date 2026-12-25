#!/bin/sh
# One direction, whole and close up, for judging while drawing.
#   scripts/costumes-2-0/look.sh <outDir> <champion> <direction>
npx tsx scripts/costumes-2-0/directions.ts "$1/$2-$3.png" "$2" "$3" "-8 -22 216 214" 640 0 &
npx tsx scripts/costumes-2-0/directions.ts "$1/$2-$3-close.png" "$2" "$3" "40 112 120 66" 650 0 &
wait
