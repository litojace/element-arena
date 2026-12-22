#!/bin/bash
# piece.sh <label> <boss> <level> <per-extra override or -> <sizes>: one run, saved and pushed when it ends.
S=/tmp/claude-0/s/632810601109/scratchpad/sim; D=/tmp/claude-0/s/632810601109/scratchpad/data
n=$1-$2-$3; o=$4; [ "$o" = - ] && o=""
cd $S/base || exit 1
RAID_SIM_SEED=2 RAID_SIM_LEVEL=$3 RAID_SIM_PER_EXTRA=$o RAID_SIM_JSON=$S/$n.json npx tsx scripts/balance/raid-sim.ts 180 $2 $5 0.35 > $S/$n.log 2>&1 || { echo "FAILED $n" >> $S/queue.log; exit 0; }
exec 9>$S/push.lock; flock 9
cp $S/$n.json $S/$n.log $D/raw/ && cd $D && git add raw && git commit -qm "Raid balance data: $n (180 runs a cell, seed 2)" && 
for t in 2 4 8 16; do git push -q origin claude/party-rewards-data && break; sleep $t; done
echo "$(date -u +%H:%M) done $n" >> $S/queue.log
