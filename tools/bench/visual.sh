export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
cd /home/user/element-arena; S=/tmp/claude-0/s/215315732532/scratchpad
R="npx playwright test --config tests/visual/playwright.config.ts --trace off --reporter=line"; t=tests/visual
$R $t/{lobby-rig-edges,lobby-fighter-rig,catalogue-still,cosmetic-review,level-cosmetics,fitting-room,fitting-room-pictures,shop-preview-parts,shop-preview-switching,stage-rig-pixels,plaza-runway-night,ring-bake,shop-stability}.spec.ts --workers=3 > $S/v1.log 2>&1
$R $t/match-nothing-loads.spec.ts $t/cosmetic-displays.spec.ts --workers=1 > $S/v2.log 2>&1
EFFECT_BUDGET_MEASURE=1 $R $t/effect-budget.spec.ts --workers=1 -g 2 > $S/v3.log 2>&1
echo DONE > $S/v.done
