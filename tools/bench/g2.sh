#!/bin/bash
# Group 2's films: before and after on both courts, then Low, phones, two at once, the edge.
S=/tmp/claude-0/s/215315732532/scratchpad; L=frostbite-lake; D=neon-rooftop
E="cart:entrance:season-astral-entrance boat:entrance:season-tide-entrance fire:entrance:season-ember-entrance peaks:entrance:season-aurora-entrance trail:entrance:trails-end-entrance"
{ for x in $E; do n=${x%%:*}; p=${x#*:}
 for v in old:4183 new:4184; do echo "$n-$L-${v%:*} ${v#*:} $p $L CHAMPION=glacelle"; echo "$n-$D-${v%:*} ${v#*:} $p $D CHAMPION=lumoth"; done; done
for x in $E; do n=${x%%:*}; p=${x#*:}
 echo "$n-low 4184 $p $L CHAMPION=duskveil GRAPHICS=low"
 echo "$n-two 4184 $p $L CHAMPION=voltkit BESIDE=170,60 HUD=1"; echo "$n-667 4184 $p $D CHAMPION=mossloth WIDTH=667 HEIGHT=375 HUD=1"; echo "$n-852 4184 $p $D CHAMPION=terradon WIDTH=852 HEIGHT=393 HUD=1"; echo "$n-edge 4184 $p $L CHAMPION=terradon AT=60,220"; done; } | xargs -P3 -L1 $S/job.sh
echo G2 >> $S/clips/done.txt
