#!/bin/bash
# shoot.sh <wt> <panels> <langs> <looks> <out> [size]
S=$(dirname "$(readlink -f "$0")"); cd $S/wt$1
VISUAL_PORT=$((4200+$1)) PANELS=$2 LANGS=$3 LOOKS=$4 OUT=$5 SIZE=${6:-667x375} PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-balloons.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -v "^\s*$" | tail -${TAIL:-25}
