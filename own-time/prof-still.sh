#!/usr/bin/env bash
# prof-still.sh OUT ROUNDS FROM: processor profiles of main (before) and 2.0 (after), in pairs, the order turned each round:
# the usual fight, and everybody standing still with no casts.
set -uo pipefail
S=/tmp/claude-0/s/880914153974/scratchpad; mkdir -p $S/$1; out=$S/$1
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome PERF_GPU=1 PERF_SECONDS=24 PERF_QUALITY=low PERF_SQUAD=mossloth,terradon,pangrove,lumoth PROFILE=cpu
spec=tests/visual/zz-prof.spec.ts
for run in $(seq $3 $(($3+$2-1))); do for mode in fight still; do
 sides="before after"; [ $((run%2)) = 0 ] && sides="after before"
 for side in $sides; do tree=now; port=4191; [ $side = after ] && { tree=snowtree; port=4192; }
  python3 $S/prof-spec.py $S/snowtree/tests/visual/battle-performance.spec.ts $S/$tree/$spec $mode || exit 1
  (cd $S/$tree; PROFILE_OUT=$out/$side-low-$mode-$run.cpu.json VISUAL_PORT=$port npx playwright test --config tests/visual/playwright.config.ts $spec -g pvp4 --trace off --workers=1 --reporter=line) > $out/$side-$mode-$run.log 2>&1; echo "$run $mode $side exit $?"; rm -f $S/$tree/$spec
 done; done; done; echo finished
