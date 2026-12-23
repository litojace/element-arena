#!/bin/bash
S=/tmp/claude-0/s/777053795297/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
P=""; for x in M:4191 U:4192 V:4193; do cd $S/${x%:*}; VISUAL_PORT=${x#*:} npx vite --config tests/visual/vite.config.ts > $S/logs/vite-${x%:*}.log 2>&1 & P="$P $!"; done
cd $S/M; cp $S/zz-three.spec.ts $S/zz-player.ts tests/visual/; sleep 12
npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-three.spec.ts --trace off --reporter=line --output=$S/t2/st 2>&1 | sed -u 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep --line-buffered -aE "START|Error|passed|failed" > $S/three.log
for p in $P; do pkill -P $p; kill $p; done; pkill -f tests/visual/vite.config
python3 - <<'Q'
import statistics as s,collections
d=collections.defaultdict(list); w=collections.defaultdict(list)
for l in open('/tmp/claude-0/s/777053795297/scratchpad/three.log'):
    f=l.split()
    if f and f[0]=='START': d[f[1],f[2]].append(int(f[3])); w[f[1],f[2]].append(f[4])
for k,v in d.items(): print(k,len(v),'mean',round(s.mean(v)),'median',round(s.median(v)),'min',min(v),'max',max(v),collections.Counter(w[k]))
Q
tail -1 $S/three.log
