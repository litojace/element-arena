# turns.sh LEVEL MOVES ROUNDS "TREE PORT TAG" ...: the sides in turns, ROUNDS times; medians of the runs
S=/tmp/claude-0/s/872716864702/scratchpad; l=$1 m=$2 n=$3; shift 3; sides=("$@")
TAGS=$(for t in "${sides[@]}"; do set -- $t; echo $3; done); for r in $(seq $n); do for t in "${sides[@]}"; do set -- $t; bash $S/cost.sh $1 $2 $S/t-$3-$l-$r.json $l $m ROUNDS=${CASTS:-5} FRAMES=${FRAMES:-105} >/dev/null; done; done
python3 $S/turns.py $l $n $TAGS
