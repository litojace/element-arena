#!/bin/bash
# Group 1's films: ring first, then every new scene, then main's.
S=/tmp/claude-0/s/215315732532/scratchpad; L=frostbite-lake; D=neon-rooftop
E="skyfall:entrance:borealis-entrance nova:entrance:nova-entrance"; V="supernova:victory:galaxy-victory meteor:victory:meteor-victory curtain:victory:borealis-victory"
{ echo "windup-kindled 4183 ultimate:lumoth $D FILM_SECONDS=1.6 PRIME=2"
for w in "new 4184" "old 4183"; do set -- $w; for x in $E $V; do n=${x%%:*}; p=${x#*:}
 echo "$n-$L-$1 $2 $p $L CHAMPION=glacelle"; echo "$n-$D-$1 $2 $p $D CHAMPION=duskveil"; done; done; } | xargs -P3 -L1 $S/job.sh
echo G1FILMS >> $S/clips/done.txt
