#!/bin/bash
# sweepc.sh <comics> <langs> <sizes>: as sweepb.sh, from the worktree `comic` as it stands (port 4197), into sweepc/
S=/tmp/claude-0/s/273782550769/scratchpad; cd $S/comic
cp /home/user/element-arena/tests/visual/zz-sweep.spec.ts tests/visual/; mkdir -p $S/sweepc; rm -f $S/sweepc.log $S/sweepc/*.png
export SETTLE=1 VISUAL_PORT=4197 SWEEP=$1 LANGS=$2 SIZES=$3 LOG=$S/sweepc.log SHOTS=$S/sweepc PW_CHROMIUM=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome | head -1)
npx playwright test --config tests/visual/playwright.config.ts zz-sweep --trace off --reporter=line --workers=${W:-1} 2>&1 | sed -u 's/\x1b\[[0-9;]*[A-Za-z]//g' > $S/sweepc.out
tail -3 $S/sweepc.out; cat $S/sweepc.log 2>/dev/null; exit 0
