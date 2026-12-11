#!/bin/bash
O=/tmp/claude-0/s/532987454544/scratchpad/ffa2
until grep -q "ALLDONE tune4" $O/queue.log; do sleep 20; done
cd $O && PLAYERS=3 ./tune.sh
