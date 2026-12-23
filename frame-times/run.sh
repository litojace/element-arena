#!/bin/bash
# in turns: main (20cbd7ecf), branch (ec5a0ba9) and late (it + c4704db56), main again; four fighters, both squads, High and Low
S=/tmp/claude-0/s/880914153974/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome PERF_SECONDS=20
declare -A D=([main]=main [again]=main [branch]=rend [late]=base) P=([main]=4191 [again]=4191 [branch]=4194 [late]=4192)
for r in 1 2 3 4 5; do [ $((r%2)) = 1 ] && T="main branch late again" || T="main late branch again"
for sc in low:first low:heavy high:first high:heavy; do for t in $T; do n=$S/pairm/$t-${sc/:/-}-$r; [ -s $n.ok ] && continue
 cd $S/${D[$t]}
 VISUAL_PORT=${P[$t]} PERF_QUALITY=${sc%:*} PERF_SQUAD=${sc#*:} npx playwright test --config tests/visual/playwright.config.ts tests/visual/battle-performance.spec.ts -g pvp4 --trace off --workers=1 --reporter=line > $n.log 2>&1 && echo ok > $n.ok
done; done; done; echo DONE
