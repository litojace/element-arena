#!/bin/bash
S=/tmp/claude-0/s/532987454544/scratchpad; O=$S/ffa2
run() { # name worktree cmd...
  local n=$1 w=$2; shift 2
  (cd $S/$w && "$@" > $O/$n.txt 2>&1); echo "DONE $n $(date -u +%H:%M)" >> $O/queue.log
}
# identity: duels and 2v2 unchanged
for w in main-wt wt-ffa-p3; do
  run id-duel-$w $w env RR_COURTS=1 RR_ONLY=wombolder,voltkit npx tsx scripts/balance/round-robin.ts - 0 1 2 hard $O/id-duel-$w.json &
  run id-teams-$w $w npx tsx scripts/balance/measure-ffa.ts 60 --mode teams --levels hard --seed 8101 --shards 1 --out $O/id-teams-$w &
done
wait
# baselines: 4-player FFA, expert/hard/human
for w in main-wt wt-ffa-p3; do
  run ffa4-$w $w npx tsx scripts/balance/measure-ffa.ts 1500 --mode ffa --levels expert,hard,human --seed 8101 --shards 2 --out $O/ffa4-$w &
done
wait
for w in main-wt wt-ffa-p3; do
  for l in expert hard; do run lh-$l-$w $w npx tsx scripts/balance/low-health.ts ffa 300 $l $O/lh-$l-$w.json & done
done
wait
echo ALLDONE >> $O/queue.log
