#!/bin/bash
# Films the fox and firebird again (new side only), then their sounds, then the clips.
S=/tmp/claude-0/s/215315732532/scratchpad; L=frostbite-lake; D=neon-rooftop; OK=$S/clips/refilm3.txt; : > $OK
jobs() { for x in fox:victory:season-aurora-victory bird:victory:season-ember-victory; do n=${x%%:*}; p=${x#*:}
 echo "$n-$L-new 4184 $p $L CHAMPION=glacelle"; echo "$n-$D-new 4184 $p $D CHAMPION=lumoth"; echo "$n-low 4184 $p $L CHAMPION=duskveil GRAPHICS=low"
 echo "$n-two 4184 $p $L CHAMPION=voltkit BESIDE=170,60 HUD=1"; echo "$n-667 4184 $p $D CHAMPION=mossloth WIDTH=667 HEIGHT=375 HUD=1"; echo "$n-852 4184 $p $D CHAMPION=terradon WIDTH=852 HEIGHT=393 HUD=1"; echo "$n-edge 4184 $p $L CHAMPION=terradon AT=60,220"; done; }
one() { n=$1; for try in 1 2; do rm -rf $S/clips/$n; $S/job.sh "$@" < /dev/null; [ "$(ls $S/clips/$n/frames 2>/dev/null | wc -l)" = 108 ] && { echo "$n ok" >> $OK; return; }; done; echo "$n FAILED" >> $OK; }
export -f one; export S OK
one $(jobs | head -1)
jobs | tail -n +2 | xargs -P3 -I{} bash -c 'one {}'
echo FILMED >> $OK
for n in fox bird; do for v in $L-new $D-new low; do $S/sound.sh $n-$v; done; done
bash $S/build-g3.sh; echo ALLDONE
