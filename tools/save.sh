#!/bin/bash
# save.sh: every finished result to the data-only branch
S=/tmp/claude-0/s/423786347213/scratchpad; cd /home/user/element-arena; export GIT_INDEX_FILE=$S/data.idx; rm -f $GIT_INDEX_FILE
for d in enc12 fin bal11; do for f in $S/$d/*.txt; do [ -f $f ] && git update-index --add --cacheinfo 100644,$(git hash-object -w $f),$d/$(basename $f); done; done
T=$(git write-tree); P=$(git ls-remote origin claude/story-chapter-2-data | cut -f1); C=$(git commit-tree $T ${P:+-p $P} -m "Chapter 2's balance runs, as they finish (data only, never merged) [skip ci]

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01DkYiJqbqb5ojbHnGxQMMbv"); git push -q origin $C:refs/heads/claude/story-chapter-2-data && echo saved $C $(ls $S/fin | wc -l)
