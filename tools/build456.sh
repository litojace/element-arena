#!/bin/bash
# build456.sh <4|5|6>: waits for a group's pairs, then its sound and its two clips; then for its checks and its sheets.
S=/tmp/claude-0/s/215315732532/scratchpad; C=$S/clips; O=$S/pics/group$1; mkdir -p $O; L=frostbite-lake; D=neon-rooftop
case $1 in
4) T="fan:Rainbow Fan:1.0
dreams:Sweet Dreams:0.95
rocks:Rockslide Flex:1.0
twins:Twin Spark:0.65
feather:Feather Fall:0.62
splash:Splashdown:0.7
moon:Crescent Bow:1.0";;
5) T="balloon:Balloons:0.9
clock:Clock Tower:0.95
disco:Disco:1.0
rocket:Fireworks:0.95
flowers:Flower Shower:0.95
level:Level Up:1.0
globe:Snow Globe:1.0
cup:Trophy:1.25";;
6) T="rainbow:Rainbow:0.9
portal:Portal:0.75
cracker:Firecracker:0.85
flurry:Flurry:0.6
key:Wind-up:1.2";;
esac
until grep -q "^G$1 PAIRS" $C/done.txt; do sleep 5; done
a=(); s=(); n3=()
while IFS=: read -r n t b; do
 for c in $L $D; do [ -f $C/$n-$c-new/audio.wav ] || $S/snd.sh $n-$c-new < /dev/null; done
 a+=(--part "$t, light court=$C/$n-$L-old,$C/$n-$L-new" --part "$t, dark court=$C/$n-$D-old,$C/$n-$D-new"); s+=(--slow "$t, slowly=$C/$n-$D-old,$C/$n-$D-new"); n3+=("$n:$t:$b")
done <<< "$T"
cd /home/user/element-arena
python3 scripts/effect-sheets/clip.py $O/1-before-after.mp4 "${a[@]}" --insert 2.4
python3 scripts/effect-sheets/clip.py $O/2-slowly.mp4 "${s[@]}" --zoom 1.5
echo "G$1 CLIPS" >> $C/done.txt
until grep -q "^G$1 CHECKS" $C/done.txt; do sleep 5; done
cd $S; python3 pics/tools/sheets.py group$1 "${n3[@]}"; echo "G$1 SHEETS" >> $C/done.txt
