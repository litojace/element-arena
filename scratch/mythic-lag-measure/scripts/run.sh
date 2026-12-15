#!/bin/bash
# usage: run.sh <outfile> <common env...> -- <variant1> <variant2> ...   (variant = "K=V K=V" string; "-" = none)
out=$1; shift
common=()
while [ "$1" != "--" ]; do common+=("$1"); shift; done; shift
cd /tmp/claude-0/s/128317864776/scratchpad/wt
for v in "$@"; do
  [ "$v" = "-" ] && v=""
  for rep in 1 2; do
    env VISUAL_PORT=4180 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome "${common[@]}" $v timeout 400 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-attrib.spec.ts --trace off --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -E "ATTRIB|failed|Error:" | head -3 >> $out
  done
done
echo DONE >> $out
