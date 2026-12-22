#!/bin/bash
# enc.sh <stage> <health> <level> <seed>: 36 Encore games with the foes at that encoreHealth ("now": as in the code)
S=/tmp/claude-0/s/423786347213/scratchpad; cd /home/user/element-arena; mkdir -p $S/enc12; O=$S/enc12/$1-h$2-$3-$4.txt; [ -s $O ] && exit
[ "$2" = now ] || export STORY_STAGE_OVERRIDE=$(npx tsx $S/enc-row.ts $1 $2)
STORY_SEED=$4 npx tsx scripts/balance/story-stages.ts $3 36 $1 encore > $O.part 2>&1 && mv $O.part $O
