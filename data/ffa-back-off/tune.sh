#!/bin/bash
# Resumable FFA_TUNING retune on P3, one round per tune-teams call (docs: 3 rounds x 2000 a level,
# fresh line-ups 5001-5003, Expert without look-ahead and Hard, random courts).
export EXPERT_OFF=lookAhead RR_COURTS=1
S=/tmp/claude-0/s/532987454544/scratchpad; O=$S/ffa2; D=$S/data-repo; T=$O/tune${PLAYERS:-4}
push() { (cd $D && rsync -a $O/ data/ffa-back-off/ --include='*/' --include='*.json' --include='*.txt' --include='*.log' --exclude='*' && git add data/ffa-back-off && git commit -qm "FFA back-off: $1" && for i in 1 2 3 4; do git push -q origin claude/bot-ffa-back-off-data && break; sleep $((i*5)); done) >> $O/push.log 2>&1; }
until grep -q "ALLDONE ffa4" $O/queue.log; do sleep 20; done
mkdir -p $T
for r in 1 2 3; do
  [ -s $T/r$r/round-1.json ] && continue
  start=""; [ $r -gt 1 ] && { node -e "const j=require('$T/r$((r-1))/round-1.json');require('fs').writeFileSync('$T/start-$r.json',JSON.stringify(j.next))"; start="--start $T/start-$r.json"; }
  rm -rf $T/r$r; mkdir -p $T/r$r
  (cd $S/wt-ffa-p3 && FRESH_BASE=$((5000 + r - 1)) npx tsx scripts/balance/tune-teams.ts 1 ${N:-2000} --mode ffa --players ${PLAYERS:-4} --levels expert,hard --fresh --shards 4 $start --out $T/r$r > $T/r$r.txt 2>&1)
  echo "DONE tune${PLAYERS:-4} round $r $(date -u +%H:%M)" >> $O/queue.log
  push "tune${PLAYERS:-4} round $r"
done
echo "ALLDONE tune${PLAYERS:-4}" >> $O/queue.log
