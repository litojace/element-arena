#!/usr/bin/env bash
# What Pangrove's drawing costs in its squad: main, 2.0's base (92ae2bc7d), the same without Leaf Storm's drawing ("dust"), and
# without any of Pangrove's effects ("wings"). For measuring only. pang-run.sh FIRST_ROUND
cd /tmp/claude-0/s/880914153974/scratchpad
for r in $(seq ${1:-1} 8); do
  FROM=$r THIRD=dust FOURTH=wings PERF_SECONDS=24 bash ft/frame-times/frame-times.sh now two ft-pang 1 low mossloth,terradon,pangrove,lumoth
  tar czf ft-pang.tgz ft-pang && bash pictures.sh "Low, free for all, Pangrove's drawing left out: round $r [skip ci]" ft-pang.tgz=$PWD/ft-pang.tgz > /dev/null 2>&1 && echo "PUSHED $r"
done
echo ALL DONE
