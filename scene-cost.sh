cd /home/user/element-arena; S=/tmp/claude-0/s/100740013007/scratchpad
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUTF=$S/scene-cost.txt; : > "$OUTF"
cp $S/zz-scene-cost.spec.ts tests/visual/zz-scene-cost.spec.ts
R(){ pkill -f tests/visual/vite.config; npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-scene-cost.spec.ts --trace off --workers=1 --reporter=line >> $S/scene-cost.log 2>&1; }
NAME=new R; git checkout -q origin/main -- apps/client/src; NAME=main R; git checkout -q HEAD -- apps/client/src; rm tests/visual/zz-scene-cost.spec.ts; pkill -f tests/visual/vite.config; git status --short; sort -t'|' -k2,3 "$OUTF"
