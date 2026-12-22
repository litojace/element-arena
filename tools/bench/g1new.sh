#!/bin/bash
# Group 1's final films: every new scene again, then Low, phones and two at once.
S=/tmp/claude-0/s/215315732532/scratchpad; L=frostbite-lake; D=neon-rooftop
E="skyfall:entrance:borealis-entrance nova:entrance:nova-entrance"; V="supernova:victory:galaxy-victory meteor:victory:meteor-victory curtain:victory:borealis-victory"
{ for x in $E $V; do n=${x%%:*}; p=${x#*:}
 echo "$n-$L-new 4184 $p $L CHAMPION=glacelle"; echo "$n-$D-new 4184 $p $D CHAMPION=duskveil"; done
for x in $E $V; do n=${x%%:*}; p=${x#*:}
 echo "$n-low 4184 $p $L CHAMPION=duskveil GRAPHICS=low"; echo "$n-reduced 4184 $p $D CHAMPION=glacelle MOTION=reduced"
 echo "$n-two 4184 $p $L CHAMPION=voltkit BESIDE=170,60 HUD=1"; echo "$n-667 4184 $p $D CHAMPION=mossloth WIDTH=667 HEIGHT=375 HUD=1"; echo "$n-edge 4184 $p $L CHAMPION=terradon AT=60,60"; done; } | xargs -P3 -L1 $S/job.sh
echo G1NEW >> $S/clips/done.txt
