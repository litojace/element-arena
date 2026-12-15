#!/bin/bash
# Usage: ab.sh <label> ; runs the switch measurement twice
cd /home/user/element-arena
S=/tmp/claude-0/s/485619310070/scratchpad
pkill -f tests/visual/vite.config; sleep 1
for i in 1 2; do
  PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome timeout 900 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-measure-switch.spec.ts --trace off --workers=1 --reporter=line > $S/ab-$1-$i.log 2>&1
  echo "$1 run $i: $(sed 's/\x1b\[[0-9;]*[A-Za-z]//g' $S/ab-$1-$i.log | grep -E '^RESULT' )"
done
pkill -f tests/visual/vite.config; true
