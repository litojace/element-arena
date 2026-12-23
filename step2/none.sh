S=/tmp/claude-0/s/609618597061/scratchpad; P=""
for x in main:4301 fast:4303 main:4305; do t=ea-${x%:*}; cd $S/$t; OUT=$S/dist-$t VISUAL_PORT=${x#*:} node_modules/.bin/vite preview --config tests/visual/zz-built.config.ts > /dev/null 2>&1 & P="$P $!"; done
sleep 8; rm -f $S/st-N.jsonl
BUILDS=main:4301,head:4303,mainAgain:4305 WEARS=none N=30 START_OUT=$S/st-N.jsonl bash $S/vis.sh $S/ea-fast 4199 $S/N.log 1 zz-three.spec.ts
kill $P; echo finished
