#!/bin/bash
# films.sh COURT OUT FILMS [workers]
cd /home/user/element-arena
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
COURT=$1 OUT=$2 FILMS=$3 WORKERS=${4:-3} npx playwright test --config scripts/effect-sheets/playwright.config.ts --trace off --output /tmp/claude-0/s/541283528308/scratchpad/pw-$$ mythic-picks.spec 2>&1 | tail -4
