#!/bin/bash
# pics.sh "<message>" <src>=<path on branch> ... : adds files to the pictures-only branch
cd /home/user/element-arena; B=claude/story-chapter-2-pictures; M="$1"; shift
git fetch -q origin $B 2>/dev/null; P=$(git rev-parse origin/$B)
export GIT_INDEX_FILE=$(mktemp -u); git read-tree $P
for a in "$@"; do git update-index --add --cacheinfo 100644,$(git hash-object -w "${a%%=*}"),"${a#*=}"; done
T=$(git write-tree); C=$(printf '%s\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01DkYiJqbqb5ojbHnGxQMMbv\n' "$M" | git commit-tree $T -p $P)
unset GIT_INDEX_FILE; git push -q origin $C:refs/heads/$B 2>&1 | grep -v negotiation; echo $C; gh api repos/litojace/element-arena/branches/claude%2Fstory-chapter-2-pictures --jq .commit.sha
