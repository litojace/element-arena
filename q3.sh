S=/tmp/claude-0/s/569699189147/scratchpad
for l in hard human; do for b in b3 b3t; do $S/rr.sh $S/snap/$b $b 24 $l; done; done
for b in b3 b3t; do $S/hz.sh $S/snap/$b $b duel 170 hard; done
