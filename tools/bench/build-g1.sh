#!/bin/bash
# Group 1's clip, slow repeats and strips, from the films.
S=/tmp/claude-0/s/215315732532/scratchpad; C=$S/clips; O=$S/pics/group1; mkdir -p $O; cd /home/user/element-arena
L=frostbite-lake; D=neon-rooftop; a=(); s=()
while IFS=: read -r n t; do
 a+=(--part "$t, light court=$C/$n-$L-old,$C/$n-$L-new" --part "$t, dark court=$C/$n-$D-old,$C/$n-$D-new" --part "$t, Low graphics=,$C/$n-low")
 s+=(--slow "$t, slowly=$C/$n-$D-old,$C/$n-$D-new")
done <<'T'
skyfall:Skyfall entrance
nova:Nova entrance
supernova:Supernova finale
meteor:Meteor finale
curtain:Sky-curtain finale
T
python3 scripts/effect-sheets/clip.py $O/1-before-after.mp4 "${a[@]}" --zoom 1.25 &
python3 scripts/effect-sheets/clip.py $O/2-slowly.mp4 "${s[@]}" --zoom 1.5 &
wait
