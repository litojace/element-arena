cd /home/user/element-arena; S=/tmp/claude-0/s/100740013007/scratchpad
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome OUTF=$S/cost2.txt GPU=1; rm -f $OUTF
R(){ pkill -f tests/visual/vite.config; npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-cost.spec.ts --trace off --workers=1 --reporter=line >> $S/cost2.log 2>&1; }
export DEV=ipad13,ipad11,promax,iphone16,se SKINS=own,voltkit-goldmend
NAME=new R; git checkout -q origin/main -- apps/client/src; NAME=main R; DEV=promax SKINS=own,voltkit-stormcrown,voltkit-goldmend SVG=1 NAME=main-svg R; DEV=promax SKINS=voltkit-stormcrown NAME=main R; git checkout -q HEAD -- apps/client/src; DEV=promax SKINS=voltkit-stormcrown NAME=new R; rm tests/visual/zz-cost.spec.ts; pkill -f tests/visual/vite.config; git status --short; cut -d'|' -f1-6 $OUTF
