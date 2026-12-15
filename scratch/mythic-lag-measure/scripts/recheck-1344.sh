#!/bin/bash
# #1344 on main at 0d0176e (merge 374bb3f), with the scratch hooks: pixels held, and one frozen frame drawn both ways.
S=/tmp/claude-0/s/128317864776/scratchpad
cd $S/wt1344
L=$S/m/recheck-1344.log; : > $L
r() { spec=$1; shift; env VISUAL_PORT=4183 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome "$@" timeout 900 npx playwright test --config tests/visual/playwright.config.ts tests/visual/$spec --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "^MEM|^AB |passed|failed|Error:" | cut -c1-2500 >> $L; }
r zz-mem.spec.ts DPR=3
r zz-mem.spec.ts DPR=2
r zz-ab.spec.ts VP=phone3 OUTDIR=$S/ab1344
r zz-ab.spec.ts VP=phone3 SKIN=voltkit-stormcrown OUTDIR=$S/ab1344
r zz-ab.spec.ts VP=desktop OUTDIR=$S/ab1344
r zz-ab.spec.ts VP=phone3 NOSKIN=1 OUTDIR=$S/ab1344
r zz-ab.spec.ts VP=desktop NOSKIN=1 OUTDIR=$S/ab1344
echo RECHECK-DONE >> $L
