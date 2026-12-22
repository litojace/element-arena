#!/bin/bash
# look.sh <out> <comic ids,> [grep] : each comic's pages as they end; REPLY=0|1
cd /home/user/element-arena; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
for id in ${2//,/ }; do O=/tmp/claude-0/s/423786347213/scratchpad/$1/$id; mkdir -p $O; rm -f $O/*.png
LOOK_OUT=$O LOOK_ID=$id npx playwright test --config tests/visual/playwright.config.ts tests/visual/tmp-ch2-look.spec.ts -g "${3:-667x375 vi|1440x900 en}" --trace off --workers=2 --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "passed|failed|Error|error" | head -8; ls $O | tr '\n' ' '; done
