S=/tmp/claude-0/s/569699189147/scratchpad
while pgrep -f hz.sh >/dev/null; do sleep 1; done
$S/rr.sh $S/snap/b2 b2 24 hard; $S/rr.sh $S/snap/b2 b2 24 human
$S/multi.sh $S/main main teams 1600 hard 4242; $S/multi.sh $S/snap/b2 b2 teams 1600 hard 4242
$S/multi.sh $S/main main ffa 1200 hard 4242; $S/multi.sh $S/snap/b2 b2 ffa 1200 hard 4242
$S/rr.sh $S/main main 6 expert;  $S/rr.sh $S/snap/b2 b2 6 expert
