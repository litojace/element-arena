cd /home/user/element-arena; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
FILMS="$1" OUT=$2 WORKERS=${3:-3} npx playwright test --config scripts/effect-sheets/playwright.config.ts --trace off --output /tmp/claude-0/s/541283528308/scratchpad/pw-lobby mythic-picks-lobby 2>&1 | tail -30 > $2.log; echo done >> $2.log
