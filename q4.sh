S=/tmp/claude-0/s/569699189147/scratchpad; M="$S/main main"; B="$S/snap/b3 b3"
$S/hz.sh $B duel 170 hard; $S/hz.sh $M teams 100 hard; $S/hz.sh $B teams 100 hard; for l in normal easy human; do $S/hz.sh $B duel 170 $l; done
bash $S/spire.sh $M; bash $S/spire.sh $B
bash $S/raid.sh $M; bash $S/raid.sh $B
for m in teams ffa; do for l in hard human; do $S/multi.sh $M $m 1600 $l 4242; $S/multi.sh $B $m 1600 $l 4242; done; done
$S/rr.sh $M 6 expert; $S/rr.sh $B 6 expert
for m in teams ffa; do $S/multi.sh $M $m 500 expert 4242; $S/multi.sh $B $m 500 expert 4242; done
