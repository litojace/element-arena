#!/bin/bash
# pages.sh <comic> <out> [runs]
cd /tmp/claude-0/s/029914424873/scratchpad/${WT:-wt-comic}
COMIC=$1 OUT=$2 RUNS=${3:-vi:667x375,es:1440x900} VISUAL_PORT=${PORT:-4185} PW_CHROMIUM=/opt/pw-browsers/chromium timeout 580 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-pages.spec.ts --trace off --workers=2 --reporter=line --output test-results/z 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -v "gvt1\|^\s*$\|proxy" | tail -${T:-60}
