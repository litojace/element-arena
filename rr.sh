#!/bin/bash
# rr.sh <dir> <tag> <games> <level> [seed] : Sunbara's pairings on players' courts
S=/tmp/claude-0/s/569699189147/scratchpad; mkdir -p $S/raw/rr; cd $1
for i in 0 1 2 3; do RR_ONLY=sunbara RR_COURTS=1 RR_SEED=${5:-5000} npx tsx scripts/balance/round-robin.ts - $i 4 $3 $4 $S/raw/rr/$2-$4-${5:-5000}-$i.json & done; wait
python3 $S/rrsum.py $2-$4-${5:-5000}
