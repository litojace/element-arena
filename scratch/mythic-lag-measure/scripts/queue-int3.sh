#!/bin/bash
# Sequential measuring queue on the ring branch at 4bd9e60 (main bffb76a + #1339 at 670f89f + #1340 at 428e3bf + #1344 + ring pictures).
S=/tmp/claude-0/s/128317864776/scratchpad
cd $S/wtint3
run() { name=$1; shift
  [ -f $S/m/int3/$name.json ] && return
  env VISUAL_PORT=4187 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUT=$S/m/int3/$name.json "$@" timeout 1700 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error" | head -3 | sed "s/^/$name: /" >> $S/m/int3/log.txt
}
SHORT=";svg,noRingPics;noRingPics;fighter,skinfx,lume,pet"
run lobby-gpu-phone1-goldmend VP=phone1 DENHIDE=1 GPU=1 FRAMES=40 CYCLES=3 VARIANTS="$SHORT"
run lobby-gpu-phone1-void     VP=phone1 DENHIDE=1 GPU=1 FRAMES=40 CYCLES=3 SKIN=voltkit-stormcrown VARIANTS="$SHORT"
run plaza-gpu-phone1-goldmend SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=3 VARIANTS=";noRingPics;fighter,skinfx,pet"
run lobby-sw-phone1-goldmend  VP=phone1 DENHIDE=1 VARIANTS="$SHORT"
run lobby-sw-phone1-void      VP=phone1 DENHIDE=1 SKIN=voltkit-stormcrown VARIANTS="$SHORT"
run plaza-sw-phone1-goldmend  SCENE=plaza VP=phone1 VARIANTS=";noRingPics;fighter,skinfx,pet"
echo QUEUE-DONE >> $S/m/int3/log.txt
