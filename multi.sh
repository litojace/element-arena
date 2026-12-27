#!/bin/bash
# multi.sh <dir> <tag> <teams|ffa> <matches> <level> <seed>
S=/tmp/claude-0/s/569699189147/scratchpad; O=$S/raw/multi/$2-$3-$5-$6; mkdir -p $O; cd $1
RR_ONLY=sunbara RR_COURTS=1 npx tsx scripts/balance/measure-ffa.ts $4 --mode $3 --levels $5 --seed $6 --out $O > $O/log.txt 2>&1
echo "$2 $3 $5 $6: $(grep -i sunbara $O/log.txt | head -2 | tr '\n' ' ')"
