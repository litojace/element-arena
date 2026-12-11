#!/bin/bash
# Resumable: each chunk (seed) is skipped once its summary exists; finished chunks are pushed.
S=/tmp/claude-0/s/532987454544/scratchpad; O=$S/ffa2; D=$S/data-repo
push() { (cd $D && mkdir -p data/ffa-back-off && rsync -a --exclude '*.txt.tmp' $O/ data/ffa-back-off/ --include='*/' --include='*.json' --include='*.txt' --include='*.log' --exclude='*' && git add data/ffa-back-off && git commit -qm "FFA back-off: $1" && for i in 1 2 3 4; do git push -q origin claude/bot-ffa-back-off-data && break; sleep $((i*5)); done) >> $O/push.log 2>&1; }
for seed in 8101 8102 8103 8104 8105; do
  for w in main-wt wt-ffa-p3; do
    out=$O/ffa4-$w-$seed
    [ -s $out/summary.json ] && continue
    (cd $S/$w && npx tsx scripts/balance/measure-ffa.ts 300 --mode ffa --levels expert,hard,human --seed $seed --shards 1 --out $out > $out.txt 2>&1; echo "DONE ffa4-$w-$seed $(date -u +%H:%M)" >> $O/queue.log) &
  done
  wait
  push "ffa4 seed $seed"
done
for w in main-wt wt-ffa-p3; do for l in expert hard; do
  f=$O/lh-$l-$w.json; [ -s $f ] && continue
  (cd $S/$w && npx tsx scripts/balance/low-health.ts ffa 300 $l $f > $O/lh-$l-$w.txt 2>&1; echo "DONE lh-$l-$w $(date -u +%H:%M)" >> $O/queue.log) &
done; done
wait; push "low-health ffa"
echo ALLDONE2 >> $O/queue.log
