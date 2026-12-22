#!/bin/bash
cd /home/user/element-arena; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
npx playwright test --config scripts/story-clips/zz.config.ts --trace off 2>&1 | grep -v agent-proxy
