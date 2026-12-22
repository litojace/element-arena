#!/bin/bash
# real.sh <level> <seed> <stage> [encore] : 36 games with the branch as it is
cd /home/user/element-arena; mkdir -p /tmp/claude-0/s/423786347213/scratchpad/bal11; O=/tmp/claude-0/s/423786347213/scratchpad/bal11/$3-${4:-trail}-$1-$2.txt; [ -s $O ] && exit
STORY_SEED=$2 npx tsx scripts/balance/story-stages.ts $1 36 $3 $4 > $O.part 2>&1 && mv $O.part $O
