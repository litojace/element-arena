#!/bin/bash
# Group 2's new side again (all but the bonfire, unchanged), then group 3; a film already in the list isn't made again.
S=/tmp/claude-0/s/215315732532/scratchpad; L=frostbite-lake; D=neon-rooftop; LIST=$S/clips/done23.txt; touch $LIST
G2="cart:entrance:season-astral-entrance boat:entrance:season-tide-entrance peaks:entrance:season-aurora-entrance trail:entrance:trails-end-entrance"
G3="fox:victory:season-aurora-victory bird:victory:season-ember-victory wheel:victory:season-astral-victory falls:victory:meteor-finale sun:victory:eclipse-finale"
news() { for x in $1; do n=${x%%:*}; p=${x#*:}
 echo "$n-$L-new 4184 $p $L CHAMPION=glacelle"; echo "$n-$D-new 4184 $p $D CHAMPION=lumoth"
 echo "$n-low 4184 $p $L CHAMPION=duskveil GRAPHICS=low"
 echo "$n-two 4184 $p $L CHAMPION=voltkit BESIDE=170,60 HUD=1"; echo "$n-667 4184 $p $D CHAMPION=mossloth WIDTH=667 HEIGHT=375 HUD=1"; echo "$n-852 4184 $p $D CHAMPION=terradon WIDTH=852 HEIGHT=393 HUD=1"; echo "$n-edge 4184 $p $L CHAMPION=terradon AT=60,220"; done; }
olds() { for x in $1; do n=${x%%:*}; p=${x#*:}; echo "$n-$L-old 4183 $p $L CHAMPION=glacelle"; echo "$n-$D-old 4183 $p $D CHAMPION=lumoth"; done; }
one() { n=$1; grep -qx "$n" $LIST && exit 0; rm -rf $S/clips/$n; $S/job.sh "$@"; [ "$(ls $S/clips/$n/frames 2>/dev/null | wc -l)" = 108 ] && echo $n >> $LIST; }
export -f one; export S LIST
news "$G2" | xargs -P3 -I{} bash -c 'one {}'; echo G2NEW >> $S/clips/done.txt
{ olds "$G3"; news "$G3"; } | xargs -P3 -I{} bash -c 'one {}'; echo G3 >> $S/clips/done.txt
