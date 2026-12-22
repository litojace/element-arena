#!/bin/bash
# strip.sh <out> <comic,comic> [langs] : frames 0.2 s apart
cd /home/user/element-arena; O=/tmp/claude-0/s/423786347213/scratchpad/$1; mkdir -p $O; rm -rf $O/*
COMICS=$2 LANGS=${3:-vi} STRIP=${STEP:-1} OUT=$O PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx playwright test --config scripts/comic-clip/playwright.config.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' > $O.log; grep -E "passed|failed|Error|error" $O.log | head; ls -R $O | head -20
