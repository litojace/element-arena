#!/bin/bash
# Resumable: a chunk (seed) is skipped once its summary exists; each finished chunk is pushed.
# Method of docs/balance-overhaul.md "Seventh pass": EXPERT_OFF=lookAhead, RR_COURTS=1.
export EXPERT_OFF=lookAhead RR_COURTS=1
S=/tmp/claude-0/s/532987454544/scratchpad; O=$S/ffa2; D=$S/data-repo
push() { (cd $D && mkdir -p data/ffa-back-off && rsync -a $O/ data/ffa-back-off/ --include='*/' --include='*.json' --include='*.txt' --include='*.log' --exclude='*' && git add data/ffa-back-off && git commit -qm "FFA back-off: $1" && for i in 1 2 3 4; do git push -q origin claude/bot-ffa-back-off-data && break; sleep $((i*5)); done) >> $O/push.log 2>&1; }
for seed in ${SEEDS:-8101 8102 8103 8104}; do
  for w in ${TREES:-main-wt wt-ffa-p3}; do
    out=$O/${TAG:-ffa4}-$w-$seed
    [ -s $out/summary.json ] && continue
    (cd $S/$w && npx tsx scripts/balance/measure-ffa.ts ${N:-500} --mode ffa --players ${PLAYERS:-4} --levels expert,hard,human --seed $seed --shards 1 ${FACTORS:+--factors $FACTORS} --out $out > $out.txt 2>&1; echo "DONE ${TAG:-ffa4}-$w-$seed $(date -u +%H:%M)" >> $O/queue.log) &
  done
  wait
  push "${TAG:-ffa4} seed $seed"
done
echo "ALLDONE ${TAG:-ffa4}" >> $O/queue.log
