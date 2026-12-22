#!/bin/bash
# build.sh : sound, then the three clips and strips, from the films
S=/tmp/claude-0/s/215315732532/scratchpad; C=$S/clips; O=$S/pics/step3; mkdir -p $O; L=frostbite-lake; D=neon-rooftop
for p in tunnel whale flare; do for c in $L $D; do [ -f $C/$p-$c-old/places.json ] || cp $C/$p-$c-new/places.json $C/$p-$c-old/; done; done
for f in flare-$L-new flare-$D-new flare-low flare-kindled flare-reduced; do echo $f; done | xargs -P3 -L1 $S/sound.sh > $S/sound.log 2>&1
cd /home/user/element-arena; X="python3 scripts/effect-sheets/clip.py"
$X $O/3-radiant-flare.mp4 --shift 200,0 --part "Light court, High=$C/flare-$L-old,$C/flare-$L-new" --part "Dark court, High=$C/flare-$D-old,$C/flare-$D-new" --part "Low graphics=,$C/flare-low" --part "Reduce motion=,$C/flare-reduced" --part "Kindled: 25% wider=$C/flare-kindled-old,$C/flare-kindled" --slow $C/flare-$D-old,$C/flare-$D-new --zoom 1.25 &
wait
