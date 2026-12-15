#!/bin/bash
# After the integration queue: Void Knight per-layer in the Plaza on main (GPU path), then battle with ring pictures on/off.
S=/tmp/claude-0/s/128317864776/scratchpad
while pgrep -f queue-int.sh >/dev/null; do sleep 5; done
mkdir -p $S/m/q2
cd $S/wt
env VISUAL_PORT=4180 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUT=$S/m/q2/plaza-gpu-void-main.json SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=4 SKIN=voltkit-stormcrown VARIANTS=";halo;gring;shards;motes;particles;skinfx;petMythic;petGlow;petParticles;pet" timeout 1700 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error" | head -3 >> $S/m/q2/log.txt
env VISUAL_PORT=4180 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUT=$S/m/q2/plaza-gpu-goldmend-main.json SCENE=plaza VP=phone1 GPU=1 FRAMES=30 CYCLES=4 VARIANTS=";halo;haloRings;haloOrn;haloLight;gring;motes;particles;skinfx;pet" timeout 1700 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error" | head -3 >> $S/m/q2/log.txt
cd $S/wtrings
for rep in 1 2; do for off in "" noRingPics; do
  env PERF_OFF=$off PERF_SKIN=goldmend PERF_SECONDS=8 VISUAL_PORT=4182 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome timeout 600 npx playwright test --config tests/visual/playwright.config.ts tests/visual/battle-performance.spec.ts -g "profiles the pvp4" --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "BATTLE_PROFILE|failed|Error" | sed "s/^/off=[$off] /" >> $S/m/q2/battle.txt
done; done
echo Q2-DONE >> $S/m/q2/log.txt
