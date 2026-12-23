# cost.sh TREE PORT OUT.json LEVEL MOVES [VAR=x...]
S=/tmp/claude-0/s/872716864702/scratchpad; cd /home/user/$1; cp $S/pictures/tools/move-cost.spec.ts scripts/effect-sheets/zz-move-cost.spec.ts
env "${@:6}" PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=$2 GRAPHICS=$4 MOVES=$5 OUT=$3 npx playwright test --config scripts/effect-sheets/playwright.config.ts --trace off --output /tmp/claude-0/s/872716864702/scratchpad/res-$2 zz-move-cost 2>&1 | grep -E "passed|failed|Error|page error" | head -5; rm -f scripts/effect-sheets/zz-move-cost.spec.ts
