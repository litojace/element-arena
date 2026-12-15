#!/bin/bash
# Sequential measuring queue on the integration tree. Each line: name | env...
S=/tmp/claude-0/s/128317864776/scratchpad
cd $S/wtint
run() { name=$1; shift
  [ -f $S/m/int/$name.json ] && return
  env VISUAL_PORT=4183 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUT=$S/m/int/$name.json "$@" timeout 1700 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error" | head -3 | sed "s/^/$name: /" >> $S/m/int/log.txt
}
FULL=";svg,noRingPics;noRingPics;svg;halo;haloOrn;haloLight;gring;motes;lume;fighter;pet;skinfx;fighter,skinfx,lume,pet"
SHORT=";svg,noRingPics;noRingPics;skinfx;pet;fighter,skinfx,lume,pet"
run lobby-sw-phone1-goldmend  VP=phone1 DENHIDE=1 VARIANTS="$FULL"
run lobby-gpu-phone1-goldmend VP=phone1 DENHIDE=1 GPU=1 FRAMES=40 CYCLES=3 VARIANTS="$FULL"
run lobby-sw-phone1-void      VP=phone1 DENHIDE=1 SKIN=voltkit-stormcrown VARIANTS="$SHORT"
run lobby-gpu-phone1-void     VP=phone1 DENHIDE=1 GPU=1 FRAMES=40 CYCLES=3 SKIN=voltkit-stormcrown VARIANTS="$SHORT"
run plaza-sw-phone1-goldmend  SCENE=plaza VP=phone1 VARIANTS=";noRingPics;skinfx;pet;petMythic;fighter;fighter,skinfx,pet"
run plaza-gpu-phone1-goldmend SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=3 VARIANTS=";noRingPics;skinfx;pet;fighter,skinfx,pet"
run plaza-sw-phone1-void      SCENE=plaza VP=phone1 SKIN=voltkit-stormcrown VARIANTS=";noRingPics;skinfx;pet;fighter,skinfx,pet"
run plaza-gpu-phone1-void     SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=3 SKIN=voltkit-stormcrown VARIANTS=";noRingPics;skinfx;pet;fighter,skinfx,pet"
run lobby-sw-phone3-goldmend  VP=phone3 DENHIDE=1 VARIANTS="$SHORT"
run lobby-sw-pc-goldmend      VP=pc DENHIDE=1 VARIANTS="$SHORT"
run lobby-sw-pc-goldmend-den  VP=pc VARIANTS=";svg,noRingPics"
run lobby-sw-phone3-void      VP=phone3 DENHIDE=1 SKIN=voltkit-stormcrown VARIANTS="$SHORT"
echo QUEUE-DONE >> $S/m/int/log.txt
