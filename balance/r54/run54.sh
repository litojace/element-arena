#!/bin/bash
# 54 games a level for chapter 6, in lots of 18, three processes at a time.
S=/tmp/claude-0/s/437165653064/scratchpad; cd $S/bal6; mkdir -p $S/bal/r54
n='"level":"normal","echo":true'; h='"level":"hard","echo":true'
export STORY_STAGE_OVERRIDE='{"c6-s1":{"foes":[{"role":"skirmisher",'$n',"wave":0},{"role":"front",'$n',"wave":1},{"role":"caster",'$n',"wave":1},{"role":"front",'$h',"wave":2},{"role":"skirmisher",'$h',"wave":2}]},"c6-t7":{"foes":[{"champion":"cindrake",'$n',"borrows":"dive"},{"champion":"pyranda","level":"easy","echo":true}]}}'
job(){ # name level stage seed health encore
  STORY_SEED=$4 STORY_KEEPER_OVERRIDE="$5" npx tsx scripts/balance/story-stages.ts $2 18 $3 $6 > $S/bal/r54/$1-$4.txt 2>&1; }
export -f job; export S
{
for seed in 9000 20000 30000; do
  echo "t8-normal normal c6-t8 $seed {\"health\":2.4}"
  echo "t8-easy easy c6-t8 $seed {\"health\":2.4}"
  echo "t8-human human c6-t8 $seed {\"health\":2.4}"
  echo "t8enc-human human c6-t8 $seed {\"encoreHealth\":1.4} encore"
done
for seed in 9000 20000 30000; do
  echo "s-human human c6-s1,c6-t7 $seed {}"
  echo "s-normal normal c6-s1,c6-t7 $seed {}"
  echo "senc-human human c6-s1,c6-t7 $seed {} encore"
done
} | tr '\n' '\0' | xargs -0 -P 3 -I{} bash -c 'set -f; set -- $0; job "$@"' {}
echo ALLDONE > $S/bal/r54/done
