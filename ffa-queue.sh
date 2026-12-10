#!/bin/bash
for wt in main-wt wt-v6; do for mode in teams ffa; do
  cd /tmp/claude-0/s/532987454544/scratchpad/$wt && RR_COURTS=1 EXPERT_OFF=lookAhead npx tsx scripts/balance/measure-ffa.ts 1500 --mode $mode --levels expert,hard --seed 8101 --shards 4 --out /tmp/claude-0/s/532987454544/scratchpad/ffa/$wt-$mode > /tmp/claude-0/s/532987454544/scratchpad/ffa/$wt-$mode.txt 2>&1
  echo "DONE $wt $mode"
done; done
