#!/usr/bin/env bash
# The final run: 2.0 (two, after) against main (now, before), and the moves alone (moves, third) in the free-for-alls.
# final-run.sh FROM TO. Pushes each round's raw logs as it ends.
cd /tmp/claude-0/s/880914153974/scratchpad
F=voltkit,cindrake,tidefin,lumoth; M=mossloth,terradon,pangrove,lumoth; A=auralynx,mystowl,glacelle,tidefin
for r in $(seq "$1" "$2"); do
  FROM=$r THIRD=moves PERF_SECONDS=24 bash ft/frame-times/frame-times.sh now two ft-final 1 "low high" $F $M $A
  FROM=$r PERF_SECONDS=24 bash ft/frame-times/frame-times.sh now two ft-final 1 "low high" duel:$F duel:$M
  [ "$r" -gt 3 ] || FROM=$r PERF_SECONDS=44 bash ft/frame-times/frame-times.sh now two ft-final-raids 1 "low high" raid:grumblecrag raid:tidewyrm raid:gloomshade raid:somnara raid:prismatail raid:emberwing raid:storm-twins
  tar czf push/ft-final.tgz ft-final ft-final-raids final-run.out
  bash pictures.sh "The final speed run, raw: rounds 1 to $r" effect-cost/raw/ft-final.tgz=$PWD/push/ft-final.tgz | head -1
  echo "ROUND $r PUSHED"
done
echo ALL DONE
