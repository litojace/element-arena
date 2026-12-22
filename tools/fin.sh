#!/bin/bash
# fin.sh <stage> <level> <seed> <encore|trail>: 36 games of the branch as committed
S=/tmp/claude-0/s/423786347213/scratchpad; cd /home/user/element-arena; mkdir -p $S/fin; O=$S/fin/$1-$4-$2-$3.txt; [ -s $O ] && exit
STORY_SEED=$3 npx tsx scripts/balance/story-stages.ts $2 36 $1 $4 > $O.part 2>&1 && mv $O.part $O
