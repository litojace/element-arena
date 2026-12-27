S=/tmp/claude-0/s/569699189147/scratchpad; cd /home/user/element-arena
[ -d $S/data ] || git worktree add -q --orphan -b claude/bots-use-own-spring-data $S/data
rsync -a $S/raw $S/data/ 2>/dev/null || cp -r $S/raw $S/data/; cp $S/*.sh $S/rrsum.py $S/*.log $S/data/ ; cd $S/data; git add -A; git commit -qm "Healing bath: raw balance data [skip ci]"; git push -q -u origin claude/bots-use-own-spring-data 2>&1 | tail -1
