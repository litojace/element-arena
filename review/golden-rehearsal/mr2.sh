#!/bin/bash
# m.sh name level size climbs difficulty
cd /tmp/claude-0/s/284782621138/scratchpad/wt; S=/tmp/claude-0/s/284782621138/scratchpad/wk
for k in 0 1 2 3; do npx tsx scripts/balance/spire-weekly.ts $2 $3 $4 $((k*14))-$((k*14+13)) $5 ${6:-1} > $S/$1-$k.jsonl & [ $((k%2)) = 1 ] && wait; done; wait
npx tsx scripts/balance/spire-weekly-report.ts $S/$1-0.jsonl,$S/$1-1.jsonl,$S/$1-2.jsonl,$S/$1-3.jsonl
