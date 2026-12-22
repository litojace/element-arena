export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
cd /home/user/element-arena; S=/tmp/claude-0/s/215315732532/scratchpad
R="npx playwright test --config tests/visual/playwright.config.ts --trace off --reporter=line --workers=1"; t=tests/visual
EFFECT_BUDGET_MEASURE=1 $R $t/effect-budget.spec.ts -g "2" > $S/v3.log 2>&1
$R $t/match-nothing-loads.spec.ts $t/cosmetic-review.spec.ts $t/cosmetic-displays.spec.ts > $S/v2.log 2>&1
echo DONE > $S/final.done
