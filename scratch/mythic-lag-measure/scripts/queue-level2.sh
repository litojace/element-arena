#!/bin/bash
# #1344 + main at 7309cb4 with the five-draw cut-out (wt1344) against the same with #1350 (wtmerge): A/B rounds, the den hidden.
S=/tmp/claude-0/s/128317864776/scratchpad
run() { tree=$1; port=$2; name=$3; shift 3
  [ -f $S/m/level2/$name.json ] && return
  (cd $S/$tree && env VARIANTS="" DENHIDE=1 VISUAL_PORT=$port PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUT=$S/m/level2/$name.json "$@" timeout 900 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error" | head -3 | sed "s/^/$name: /" >> $S/m/level2/log.txt)
}
for round in 1 2 3; do
  for look in goldmend void plain; do
    case $look in goldmend) L="SKIN=voltkit-goldmend";; void) L="SKIN=voltkit-stormcrown";; plain) L="PLAIN=1";; esac
    for cfg in "sw1 VP=phone1 FRAMES=90 CYCLES=4" "sw3 VP=phone3 FRAMES=90 CYCLES=4" "gpu1 VP=phone1 GPU=1 FRAMES=40 CYCLES=4"; do
      set -- $cfg; c=$1; shift
      run wt1344 4183 five-$c-$look-r$round $L "$@"
      run wtmerge 4184 none-$c-$look-r$round $L "$@"
    done
  done
done
echo QUEUE-DONE >> $S/m/level2/log.txt
