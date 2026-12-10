#!/bin/bash
# rl.sh <worktree> <level> <seed> <games> <outprefix> [shards]
WT=$1; LV=$2; SEED=$3; G=$4; OUT=$5; N=${6:-4}
cd $WT
for i in $(seq 0 $((N-1))); do
  RR_COURTS=1 RR_SEED=$SEED EXPERT_OFF=lookAhead npx tsx scripts/balance/round-length.ts $i $N $G $LV ${OUT}.$i.json &
done
wait
echo DONE $OUT
