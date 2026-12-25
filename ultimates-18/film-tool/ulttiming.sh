#!/bin/bash
# ulttiming.sh <port> <champion>...: when each clip of a film's sound starts → ult/<c>/timing.json
S=/tmp/claude-0/s/994232672153/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=$1 PLAYER=0; shift; cd $S/mv
for c in "$@"; do mkdir -p $S/ult/$c/t; ROUND=$S/ult/$c/dump.json OUT=$S/ult/$c/t npx playwright test --config scripts/skill-sfx/playwright.config.ts play-match.spec.ts --output=$S/ult/o-$c --trace off > $S/ult/$c/t/log 2>&1 || echo "$c timing failed"; mv $S/ult/$c/t/timing.json $S/ult/$c/; done
