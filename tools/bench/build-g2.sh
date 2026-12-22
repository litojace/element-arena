#!/bin/bash
# Group 2's clip, slow repeats and strips, from the films.
S=/tmp/claude-0/s/215315732532/scratchpad; C=$S/clips; O=$S/pics/group2; mkdir -p $O; cd /home/user/element-arena
L=frostbite-lake; D=neon-rooftop; a=(); s=()
while IFS=: read -r n t; do
 a+=(--part "$t, light court=$C/$n-$L-old,$C/$n-$L-new" --part "$t, dark court=$C/$n-$D-old,$C/$n-$D-new" --part "$t, Low graphics=,$C/$n-low")
 s+=(--slow "$t, slowly=$C/$n-$D-old,$C/$n-$D-new")
done <<'T'
cart:Astral Carnival entrance
boat:Tidal Voyage entrance
fire:Ember Festival entrance
peaks:Aurora Trails entrance
trail:Trail's End entrance
T
python3 scripts/effect-sheets/clip.py $O/1-before-after.mp4 "${a[@]}" --zoom 1.25 &
python3 scripts/effect-sheets/clip.py $O/2-slowly.mp4 "${s[@]}" --zoom 1.5 &
wait
