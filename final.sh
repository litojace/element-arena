S=/tmp/claude-0/s/569699189147/scratchpad; M="$S/main main"; C="$S/snap/c1 c1"
save(){ bash $S/pushdata.sh >/dev/null 2>&1; }
$S/rr.sh $C 6 hard; $S/rr.sh $C 6 human; save
for l in hard normal easy human; do $S/hz.sh $S/main main2 duel 170 $l; $S/hz.sh $C duel 170 $l; done; $S/hz.sh $C teams 100 hard; save
for l in hard human; do $S/multi.sh $C teams 1600 $l 4242; done; save
bash $S/spire.sh $C; bash $S/raid.sh $C; save
mkdir -p $S/raw/story
for l in hard human; do (cd $S/main; npx tsx scripts/balance/story-stages.ts $l 54 > $S/raw/story/main-$l.txt 2>&1) & (cd $S/snap/c1; npx tsx scripts/balance/story-stages.ts $l 54 > $S/raw/story/c1-$l.txt 2>&1) & done; wait; echo story done; save
for l in hard human; do $S/multi.sh $M ffa 1600 $l 9191; $S/multi.sh $C ffa 1600 $l 9191; done; save
$S/rr.sh $M 4 expert; $S/rr.sh $C 4 expert; save
for m in teams ffa; do $S/multi.sh $M $m 400 expert 4242; $S/multi.sh $C $m 400 expert 4242; save; done
echo ALL DONE
