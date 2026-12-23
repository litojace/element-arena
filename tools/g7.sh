#!/bin/bash
# g7.sh: films of the eight Shop scenes: before and after on both courts, then the checks. A film in the list isn't made again.
S=/tmp/claude-0/s/215315732532/scratchpad; L=frostbite-lake; D=neon-rooftop; LIST=$S/clips/done7.txt; touch $LIST; NEW=4184
G="arcade:entrance:retro-entrance bloom:entrance:garden-entrance castle:entrance:seaside-entrance bubble:entrance:bubble-entrance smoke:entrance:smoke-entrance cake:victory:candy-victory sunset:victory:seaside-victory gift:entrance:candy-entrance"
pairs() { for x in $G; do n=${x%%:*}; p=${x#*:}
 echo "$n-$L-old 4183 $p $L CHAMPION=glacelle"; echo "$n-$L-new $NEW $p $L CHAMPION=glacelle"
 echo "$n-$D-old 4183 $p $D CHAMPION=lumoth"; echo "$n-$D-new $NEW $p $D CHAMPION=lumoth"; done; }
checks() { for x in $G; do n=${x%%:*}; p=${x#*:}
 echo "$n-two $NEW $p $L CHAMPION=voltkit BESIDE=170,60 HUD=1"; echo "$n-667 $NEW $p $D CHAMPION=mossloth WIDTH=667 HEIGHT=375 HUD=1"
 echo "$n-852 $NEW $p $D CHAMPION=terradon WIDTH=852 HEIGHT=393 HUD=1"; echo "$n-edge $NEW $p $L CHAMPION=terradon AT=60,220"
 echo "$n-low $NEW $p $D CHAMPION=lumoth GRAPHICS=low"; done; }
one() { n=$1; grep -qx "$n" $LIST && exit 0; rm -rf $S/clips/$n; bash $S/pics/tools/job.sh "$@"; [ "$(ls $S/clips/$n/frames 2>/dev/null | wc -l)" = 108 ] && echo $n >> $LIST; }
export -f one; export S LIST SCRATCH=$S
pairs | xargs -P3 -I{} bash -c 'one {}'; echo "G7 PAIRS" >> $S/clips/done.txt
checks | xargs -P${JOBS:-3} -I{} bash -c 'one {}'; echo "G7 CHECKS" >> $S/clips/done.txt
