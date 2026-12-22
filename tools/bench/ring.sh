export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
S=/tmp/claude-0/s/215315732532/scratchpad
$S/job.sh ring-kindled 4182 ultimate:lumoth neon-rooftop FILM_SECONDS=3.8 PRIME=2; echo RINGFILM >> $S/clips/done.txt
cd $S/ring; EFFECT_BUDGET_MEASURE=1 VISUAL_PORT=4182 npx playwright test --config tests/visual/playwright.config.ts tests/visual/effect-budget.spec.ts --trace off --workers=1 --reporter=line -g "2" > $S/r3.log 2>&1
VISUAL_PORT=4182 npx playwright test --config tests/visual/playwright.config.ts tests/visual/match-nothing-loads.spec.ts --trace off --workers=1 --reporter=line > $S/r4.log 2>&1
echo RINGDONE >> $S/clips/done.txt
