#!/bin/bash
# The ring pictures branch (pr2) on main at 97ceb6c: checks first, then main (wtmain, rings live) against the branch (rings as pictures), in turn.
S=/tmp/claude-0/s/128317864776/scratchpad
L=$S/m/queue-rings.log; : > $L
pw() { dir=$1; port=$2; shift 2; (cd $S/$dir && env VISUAL_PORT=$port PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome "${ENVS[@]}" npx playwright test --config tests/visual/playwright.config.ts "$@" --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | tr '\r' '\n' | grep -E "^\s+[0-9]+\) |Error:|Expected|Received|passed|failed|flaky|skipped| ms: far " | head -60 >> $L); }
echo "== 1. unit + integration" >> $L
(cd $S/pr2 && npx vitest run tests/unit tests/integration 2>&1 | tail -8 >> $L)
echo "== 2. visual specs (2 workers)" >> $L
ENVS=(RING_SHOTS=$S/ringshots5)
pw pr2 4185 tests/visual/ring-bake.spec.ts tests/visual/stage-rig-pixels.spec.ts tests/visual/lobby-pet-layer.spec.ts tests/visual/lobby-pet.spec.ts tests/visual/lobby.spec.ts tests/visual/lobby-fighter-rig.spec.ts tests/visual/lobby-rig-edges.spec.ts tests/visual/plaza-pets.spec.ts tests/visual/plaza-turn.spec.ts tests/visual/plaza-pair.spec.ts tests/visual/shop-preview-parts.spec.ts tests/visual/preview-canvas.spec.ts tests/visual/match-nothing-loads.spec.ts --workers=2
ENVS=()
echo "== 3. effect-budget, battle-style-budget (1 worker)" >> $L
pw pr2 4185 tests/visual/effect-budget.spec.ts tests/visual/battle-style-budget.spec.ts --workers=1
echo "== 4. measuring" >> $L
run() { tree=$1; port=$2; name=$3; shift 3
  [ -f $S/m/rings/$name.json ] && return
  (cd $S/$tree && env VARIANTS="" DENHIDE=1 VISUAL_PORT=$port PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUT=$S/m/rings/$name.json "$@" timeout 900 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error" | head -3 | sed "s/^/$name: /" >> $S/m/rings/log.txt)
}
for round in 1 2 3; do
  for look in goldmend void; do
    case $look in goldmend) K="SKIN=voltkit-goldmend";; void) K="SKIN=voltkit-stormcrown";; esac
    for cfg in "lobby-sw1 VP=phone1 FRAMES=90 CYCLES=4" "lobby-gpu1 VP=phone1 GPU=1 FRAMES=40 CYCLES=4" "plaza-sw1 SCENE=plaza VP=phone1 FRAMES=90 CYCLES=4" "plaza-gpu1 SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=4"; do
      set -- $cfg; c=$1; shift
      run wtmain 4180 live-$c-$look-r$round $K "$@"
      run pr2 4185 pics-$c-$look-r$round $K "$@"
    done
  done
done
tail -2 $S/m/rings/log.txt >> $L
echo QUEUE-RINGS-DONE >> $L
