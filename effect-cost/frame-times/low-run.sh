#!/usr/bin/env bash
# Low in the free-for-alls again, 8 rounds set beforehand: main (before), 2.0 (after), 2.0 with less ground dust at Low (third).
cd /tmp/claude-0/s/880914153974/scratchpad
for r in $(seq "$1" 8); do
  FROM=$r THIRD=dust PERF_SECONDS=24 bash ft/frame-times/frame-times.sh now two ft-low 1 low voltkit,cindrake,tidefin,lumoth mossloth,terradon,pangrove,lumoth auralynx,mystowl,glacelle,tidefin
  tar czf push/ft-low.tgz ft-low low-run.out; bash pictures.sh "Low again, with less ground dust as a third side: rounds 1 to $r" effect-cost/raw/ft-low.tgz=$PWD/push/ft-low.tgz | head -1; echo "ROUND $r PUSHED"
done
echo ALL DONE
