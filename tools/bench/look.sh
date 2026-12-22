#!/bin/bash
# look.sh <id> <out.png> <t,t,…> [cols]
cd /home/user/element-arena; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
VISUAL_PORT=4187 ID=$1 OUT=/tmp/claude-0/s/215315732532/scratchpad/$2 T=$3 COLS=${4:-4} timeout 100 npx playwright test --config scripts/effect-sheets/playwright.config.ts --output /tmp/claude-0/s/215315732532/scratchpad/pwout/look-$1 --trace off zz-look 2>&1 | grep -E "Error|passed|failed" | head -5
