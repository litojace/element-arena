#!/usr/bin/env bash
# Which of the Mossloth squad's four costs it: each in turn swapped for Voltkit, main (before) against 2.0's base 92ae2bc7d (after), Low.
# swap-run.sh FIRST_ROUND
cd /tmp/claude-0/s/880914153974/scratchpad
for r in $(seq ${1:-1} 8); do
  FROM=$r PERF_SECONDS=24 bash ft/frame-times/frame-times.sh now two ft-swap 1 low all=mossloth,terradon,pangrove,lumoth nomossloth=voltkit,terradon,pangrove,lumoth noterradon=mossloth,voltkit,pangrove,lumoth nopangrove=mossloth,terradon,voltkit,lumoth nolumoth=mossloth,terradon,pangrove,voltkit
  tar czf ft-swap.tgz ft-swap && bash pictures.sh "The Mossloth squad, one fighter swapped at a time, Low: round $r [skip ci]" ft-swap.tgz=$PWD/ft-swap.tgz > /dev/null 2>&1 && echo "PUSHED $r"
done
echo ALL DONE
bash wings-run.sh > wings-run.out 2>&1
