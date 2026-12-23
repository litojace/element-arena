#!/bin/bash
# lines.sh <out.tsv> <runs>: every bubble's lines as drawn
cd /tmp/claude-0/s/029914424873/scratchpad/wt-comic
OUT=$1 RUNS=$2 VISUAL_PORT=4185 PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-lines.spec.ts --trace off --workers=3 --reporter=line --output test-results/zl 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "^ +[0-9]+ (passed|failed)|^ +[0-9]+\) |Error:"
