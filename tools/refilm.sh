#!/bin/bash
# refilm.sh <film name> <victory|entrance>:<id> <group>: holds the queue, moves g1 to the branch's head, films one piece's six films again (its sound kept), lets the queue go on, then cuts the group again.
S=/tmp/claude-0/s/215315732532/scratchpad; export S; N=$1 P=$2 G=$3; L=frostbite-lake; D=neon-rooftop
Q=$(pgrep -f "^xargs -P3"); [ -n "$Q" ] && kill -STOP $Q
while pgrep -f "clips.spec" > /dev/null; do sleep 2; done
git -C $S/g1 checkout -q --detach claude/signature-effects
for p in $(pgrep -f "vite.js --config tests/visual"); do [ "$(readlink /proc/$p/cwd)" = "$S/g1" ] && kill $p; done; sleep 1
(cd $S/g1 && VISUAL_PORT=4184 nohup node node_modules/vite/bin/vite.js --config tests/visual/vite.config.ts > $S/v4184.log 2>&1 &); sleep 6
sed -i -E "/^$N-(.*-new|two|667|852|edge)$/d" $S/clips/done456.txt
one() { n=$1; cp $S/clips/$n/audio.wav $S/$n.wav 2>/dev/null; rm -rf $S/clips/$n; $S/job.sh "$@"; [ -f $S/$n.wav ] && mv $S/$n.wav $S/clips/$n/audio.wav; [ "$(ls $S/clips/$n/frames | wc -l)" = 108 ] && echo $n >> $S/clips/done456.txt; }; export -f one
printf '%s\n' "$N-$L-new 4184 $P $L CHAMPION=glacelle" "$N-$D-new 4184 $P $D CHAMPION=lumoth" "$N-two 4184 $P $L CHAMPION=voltkit BESIDE=170,60 HUD=1" "$N-667 4184 $P $D CHAMPION=mossloth WIDTH=667 HEIGHT=375 HUD=1" "$N-852 4184 $P $D CHAMPION=terradon WIDTH=852 HEIGHT=393 HUD=1" "$N-edge 4184 $P $L CHAMPION=terradon AT=60,220" | xargs -P 4 -I{} bash -c 'one {}'
[ -n "$Q" ] && kill -CONT $Q
echo "$N REFILMED"
