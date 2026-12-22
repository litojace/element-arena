. /tmp/claude-0/s/215315732532/scratchpad/env.sh
until [ -f $S/chain.done ]; do sleep 3; done
export WORKERS=4; rm -rf $S/ult
OUT=$S/ult film ultimates.spec > $S/ult.log 2>&1
echo done > $S/chain2.done
