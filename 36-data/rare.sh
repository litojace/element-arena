# old and new sound of each rare dump
S=/tmp/claude-0/s/942005895929/scratchpad; F=$S/film; cd /home/user/element-arena; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome PLAYER=0
for d in ${@:-hits cragmuff inkpurr twins prismell snoozaku}; do for v in today new; do ONLY=$v ROUND=$F/rare-$d.json OUT=$F/rare-$d npx playwright test --config scripts/skill-sfx/playwright.config.ts play-match.spec.ts --trace off --output $S/pw/rare > $S/a-rare-$d-$v.log 2>&1 || echo FAILED $d $v; done; done
