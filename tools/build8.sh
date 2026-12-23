#!/bin/bash
# build8.sh: the last eight entrances' clips and sheets, once their films are there.
S=/tmp/claude-0/s/215315732532/scratchpad; C=$S/clips; O=$S/pics/group8; L=frostbite-lake; D=neon-rooftop
T="comet:Comet arrival:0.85
sunburst:Sunburst:1.2
firefall:Firefall:1.05
mountain:Mountainborn:1.15
riptide:Riptide:0.5
dream:Dreamdrift:0.95
storm:Lightning-strike:1.2
shadow:Shadowstep:0.95"
a=(); s=(); n3=(); h=()
while IFS=: read -r n t b; do
 for c in $L $D; do [ -f $C/$n-$c-new/audio.wav ] || SCRATCH=$S bash $S/pics/tools/snd.sh $n-$c-new < /dev/null; done
 a+=(--part "$t, light court=$C/$n-$L-old,$C/$n-$L-new" --part "$t, dark court=$C/$n-$D-old,$C/$n-$D-new"); s+=(--slow "$t, slowly=$C/$n-$D-old,$C/$n-$D-new"); h+=(--part "$t=$C/$n-$D-new,$C/$n-low"); n3+=("$n:$t:$b")
done <<< "$T"
cd /home/user/element-arena
python3 scripts/effect-sheets/clip.py $O/1-before-after.mp4 "${a[@]}" --insert 2.4
python3 scripts/effect-sheets/clip.py $O/2-slowly.mp4 "${s[@]}" --zoom 1.5
python3 $S/hl_clip.py $O/3-high-and-low.mp4 "${h[@]}" --insert 2.4
cd $S; python3 pics/tools/sheets.py group8 "${n3[@]}"
