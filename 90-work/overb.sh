#!/bin/bash
# overb.sh <comics> <langs> <sizes>: bubbles hanging over somebody else, worktree `comic`
S=/tmp/claude-0/s/273782550769/scratchpad; cd $S/comic; cp $S/zz-over.spec.ts tests/visual/; rm -f $S/overb.log
export VISUAL_PORT=4197 SWEEP=$1 LANGS=$2 SIZES=$3 LOG=$S/overb.log PW_CHROMIUM=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome | head -1)
npx playwright test --config tests/visual/playwright.config.ts zz-over --trace off --reporter=line --workers=${W:-2} 2>&1 | sed -u 's/\x1b\[[0-9;]*[A-Za-z]//g' > $S/overb.out
tail -2 $S/overb.out; sort $S/overb.log 2>/dev/null; exit 0
