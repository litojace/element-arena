#!/bin/bash
# job.sh <name> <port> <piece> <court> [VAR=value…]
S=/tmp/claude-0/s/215315732532/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
n=$1; export VISUAL_PORT=$2 PIECE=$3 COURT=$4; shift 4; for v in "$@"; do export "$v"; done
export OUT=$S/clips/$n; cd /home/user/element-arena
npx playwright test --config scripts/effect-sheets/playwright.config.ts --output $S/pwout/$n --trace off clips.spec > $S/clips/$n.log 2>&1; echo "$n $(ls $OUT/frames | wc -l)" >> $S/clips/done.txt
