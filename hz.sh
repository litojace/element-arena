#!/bin/bash
# hz.sh <dir> <tag> <mode> <matches> <level>
S=/tmp/claude-0/s/569699189147/scratchpad; mkdir -p $S/raw/hz; cd $1
for i in 0 1 2 3; do HZ_SHARD=$i/4 npx tsx scripts/balance/healing-zones.ts $3 $4 $5 $S/raw/hz/$2-$3-$5-$i.json >/dev/null & done; wait
echo "$2 $3 $5"; npx tsx scripts/balance/healing-zones.ts --sum $S/raw/hz/$2-$3-$5-{0,1,2,3}.json
