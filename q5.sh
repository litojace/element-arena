S=/tmp/claude-0/s/569699189147/scratchpad
while pgrep -f "[/]q4.sh" >/dev/null; do sleep 5; done
mkdir -p $S/raw/story
for t in main b3; do d=$S/snap/b3; [ $t = main ] && d=$S/main; cd $d
for l in hard human; do npx tsx scripts/balance/story-stages.ts $l 54 > $S/raw/story/$t-$l.txt 2>&1 & done; done; wait; echo story done
for l in hard normal easy human; do $S/hz.sh $S/main main2 duel 170 $l; done
bash $S/pushdata.sh
