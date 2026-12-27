S=/tmp/claude-0/s/569699189147/scratchpad; cd /tmp/claude-0/s/569699189147/scratchpad/main
for v in main b3; do
ROUND=$S/clip/$v-279.json VIEW=phone SE=1 PLAYER=0 FPS=30 SCALE=2 PROMO_LANG=vi NAMES=Sunbara,Glacelle OUT=$S/clip/$v PW_CHROMIUM=$(ls /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1) npx playwright test --config scripts/pvp-video/playwright.config.ts record.spec.ts --trace off
done
