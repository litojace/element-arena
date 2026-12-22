S=/tmp/claude-0/s/942005895929/scratchpad; F=$S/film; cd /home/user/element-arena
PLAYER=0 VIEW=phone SE=1 SCALE=2 FPS=30 NAMES=${NAMES:-You,Milo,Juno,Kai} ROUND=$F/$1.json OUT=$F/$1 npx playwright test --config scripts/pvp-video/playwright.config.ts record.spec.ts --trace off --output $S/tr-$1 > $S/f-$1.log 2>&1
