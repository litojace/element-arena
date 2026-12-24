# film2.sh comics langs size strip outdir: films from the main tree on its own port; done files are kept, so it can go on where it stopped
S=/tmp/claude-0/s/273782550769/scratchpad; cd /home/user/element-arena
export VISUAL_PORT=4284 PW_CHROMIUM=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome | head -1)
export COMICS=$1 LANGS=$2 SIZE=$3 STRIP=$4 OUT=$5
npx playwright test --config scripts/zz-clip/playwright.config.ts --trace off --workers=${W:-1} --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep --line-buffered -aE " s, [0-9]+ frames|passed|failed|Error|\] [A-Za-z]" 
