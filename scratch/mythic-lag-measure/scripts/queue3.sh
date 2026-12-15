#!/bin/bash
# The reworked ring branch (main + #1339 + #1340 + #1344 + ring pictures): before/after and per layer.
S=/tmp/claude-0/s/128317864776/scratchpad
cd $S/wtint2
run() { name=$1; shift
  [ -f $S/m/int2/$name.json ] && return
  env VISUAL_PORT=4185 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUT=$S/m/int2/$name.json "$@" timeout 1700 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error" | head -3 | sed "s/^/$name: /" >> $S/m/int2/log.txt
}
G=";svg,noRingPics;noRingPics;noGroundPics;halo;haloOrn;haloLight;gring;skinfx;fighter;pet;fighter,skinfx,lume,pet"
V=";svg,noRingPics;noRingPics;skinfx;pet;fighter,skinfx,lume,pet"
P=";noRingPics;noGroundPics;skinfx;pet;fighter,skinfx,pet"
run lobby-gpu-phone1-goldmend VP=phone1 DENHIDE=1 GPU=1 FRAMES=40 CYCLES=4 VARIANTS="$G"
run plaza-gpu-phone1-goldmend SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=4 VARIANTS="$P"
run plaza-gpu-phone1-void     SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=4 SKIN=voltkit-stormcrown VARIANTS="$P"
run lobby-gpu-phone1-void     VP=phone1 DENHIDE=1 GPU=1 FRAMES=40 CYCLES=4 SKIN=voltkit-stormcrown VARIANTS="$V"
run lobby-sw-phone1-goldmend  VP=phone1 DENHIDE=1 VARIANTS="$G"
run lobby-sw-phone1-void      VP=phone1 DENHIDE=1 SKIN=voltkit-stormcrown VARIANTS="$V"
run lobby-sw-phone3-goldmend  VP=phone3 DENHIDE=1 VARIANTS="$V"
run lobby-sw-phone3-void      VP=phone3 DENHIDE=1 SKIN=voltkit-stormcrown VARIANTS="$V"
run plaza-sw-phone1-goldmend  SCENE=plaza VP=phone1 VARIANTS="$P"
run plaza-sw-phone1-void      SCENE=plaza VP=phone1 SKIN=voltkit-stormcrown VARIANTS="$P"
echo QUEUE-DONE >> $S/m/int2/log.txt
