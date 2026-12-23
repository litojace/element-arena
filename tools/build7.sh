#!/bin/bash
# build7.sh: the eight Shop scenes' clips and sheets, once g7.sh has filmed them (nothing here waits).
S=/tmp/claude-0/s/215315732532/scratchpad; C=$S/clips; O=$S/pics/group7; mkdir -p $O; L=frostbite-lake; D=neon-rooftop
T="gift:Gift-box:1.0
arcade:Player One:1.35
bloom:Bloom:1.1
castle:Sandcastle:0.5
bubble:Bubble:1.1
smoke:Smoke-bomb:0.55
cake:Cake:1.95
sunset:Sunset:1.2"
a=(); s=(); n3=()
while IFS=: read -r n t b; do
 for c in $L $D; do [ -f $C/$n-$c-new/audio.wav ] || SCRATCH=$S bash $S/pics/tools/snd.sh $n-$c-new < /dev/null; done
 a+=(--part "$t, light court=$C/$n-$L-old,$C/$n-$L-new" --part "$t, dark court=$C/$n-$D-old,$C/$n-$D-new"); s+=(--slow "$t, slowly=$C/$n-$D-old,$C/$n-$D-new"); n3+=("$n:$t:$b")
done <<< "$T"
cd /home/user/element-arena
python3 scripts/effect-sheets/clip.py $O/1-before-after.mp4 "${a[@]}" --insert 2.4
python3 scripts/effect-sheets/clip.py $O/2-slowly.mp4 "${s[@]}" --zoom 1.5
cd $S; python3 pics/tools/sheets.py group7 "${n3[@]}"
