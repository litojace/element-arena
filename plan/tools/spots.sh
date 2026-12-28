# spots.sh <log name> <comic/page,...>: where bubbles and figures are, and what is wrong, in every language
set -u; cd /home/user/element-arena; S=/tmp/claude-0/s/537488956241/scratchpad
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
mkdir -p $S/soft/$1; : > $S/soft/$1/log
cp $S/soft/zz-c7-spots.spec.ts tests/visual/
COMIC_WIDTHS=${COMIC_WIDTHS:-0.96,0.98,1.02} C7_LOG=$S/soft/$1/log C7_PAGES=$2 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-c7-spots.spec.ts --trace off --workers=3 --reporter=line --output $S/vis8 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "Error|passed|failed" | head
rm -f tests/visual/zz-c7-spots.spec.ts
sort -k2,2 -s $S/soft/$1/log
