#!/bin/bash
# vis.sh <log> <args...>: visual specs, restarted harness; prints fails + problems
cd ${ROOT:-/home/user/element-arena}; L=/tmp/claude-0/s/423786347213/scratchpad/$1; shift
pkill -f tests/visual/vite.config; sleep 1
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx playwright test --config tests/visual/playwright.config.ts "$@" --trace off --workers=2 --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' > $L
grep -E '^\s+[0-9]+\) |^\s+[0-9]+ (passed|failed|flaky)|^\s+\+\s+"|Error: ' $L | cut -c1-230; echo FIN >> $L
