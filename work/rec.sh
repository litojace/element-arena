#!/bin/bash
cd /home/user/council; export STILLS=$3 REEL_OUT=/tmp/claude-0/s/201210275515/scratchpad/film PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REEL=$1
npx playwright test --config scripts/instagram/moment-reels/playwright.config.ts $2.spec.ts --trace off --output /tmp/pw-$1-$2 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' > $REEL_OUT/$2-$1.log; echo "end $(date +%T)" >> $REEL_OUT/$2-$1.log
