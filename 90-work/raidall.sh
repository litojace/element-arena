S=/tmp/claude-0/s/273782550769/scratchpad; cd /home/user/element-arena
B=grumblecrag,tidewyrm,gloomshade,somnara,prismatail,emberwing,storm-twins
nice -n 19 npx tsx $S/raidhash.mts $S/base $B > $S/raid-base.txt 2>$S/raid-base.err
nice -n 19 npx tsx $S/raidhash.mts /home/user/element-arena $B > $S/raid-head.txt 2>$S/raid-head.err
wc -l $S/raid-base.txt $S/raid-head.txt; diff $S/raid-base.txt $S/raid-head.txt && echo SAME
tail -2 $S/raid-*.err
