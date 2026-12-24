# over.sh <comics> <pages to shoot> <out> [langs]
cd /home/user/element-arena; S=/tmp/claude-0/s/602880262297/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome; mkdir -p $3
COMIC=$1 SHOTS=$2 OUT=$3 LANGS=${4:-en,vi,es,zh-Hans,ja,ko} npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-over.spec.ts --trace off --workers=4 --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' > $S/over.log
grep -E "passed|failed|Error:" $S/over.log; grep -o "OVER .*" $S/over.log | sort -u | awk '{k=$3" "$4" "$5" "$6" "$7" "$8; l[k]=l[k]" "$2} END{for(k in l)print k":"l[k]}' | sort | cut -c1-170
