#!/bin/bash
# p.sh names|@place : paint
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
cd /home/user/element-arena; npx prettier --write apps/client/src/story/comic/scenery/paint/{sets,shallows*}.ts >/dev/null
if [[ $1 == @* ]]; then export PLACES=${1#@}; else export SCENERY=$1; fi
npx playwright test --config scripts/story-paint/playwright.config.ts --workers=3 2>&1 | grep -E "KB|passed|failed|rror" | tail -60
