#!/bin/bash
# parts.sh <reel> <n> <k...>: films parts k of n at once against the shared server
cd /home/user/council; unset STILLS; export REEL=$1 REEL_OUT=/tmp/claude-0/s/201210275515/scratchpad/film PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome; n=$2; shift 2
for k in "$@"; do PART=$k/$n npx playwright test --config scripts/instagram/moment-reels/playwright.config.ts record.spec.ts --trace off --output /tmp/pw-$REEL-$n-$k 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' > $REEL_OUT/part-$REEL-$k.log & done; wait
grep -hE "passed|failed|Error" $REEL_OUT/part-$REEL-*.log; date +%T
