. /tmp/claude-0/s/215315732532/scratchpad/env.sh
export WORKERS=4
rm -rf $S/battle $S/close $S/ult
OUT=$S/ult film ultimates.spec > $S/ult.log 2>&1
OUT=$S/battle film effect-sheets.spec > $S/battle.log 2>&1
WIDTH=1688 HEIGHT=780 OUT=$S/close film effect-sheets.spec > $S/close.log 2>&1
echo done > $S/chain.done
