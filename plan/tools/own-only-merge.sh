#!/usr/bin/env bash
# Merge <branch> into the checked-out one, keeping every path that <session>'s
# own commits never touched as it is here. Leaves the merge uncommitted, with
# only that session's own conflicts to settle.
#   own-only-merge.sh <branch> <session id> <base the branch grew from> [path...]
# A path changed only while settling a merge is not in those commits: run
# lost-lines.py after this, and name here the paths of yours that it prints.
set -euo pipefail
branch=$1 session=$2 base=$3
shift 3
[ -z "$(git status --porcelain -uno)" ] || { echo "own-only-merge: the worktree has changes" >&2; exit 1; }
tmp=$(mktemp -d)
git log --no-merges --format=%H --grep="$session" "$base..$branch" |
  while read -r c; do git show --format= --name-only --no-renames "$c"; done >"$tmp/commits"
{ cat "$tmp/commits"; [ $# -eq 0 ] || printf '%s\n' "$@"; } | sort -u >"$tmp/own"
[ -s "$tmp/commits" ] || { echo "own-only-merge: no commit of $session in $base..$branch" >&2; exit 1; }
git merge --no-commit --no-ff "$branch" >/dev/null 2>&1 || true
git rev-parse -q --verify MERGE_HEAD >/dev/null || { echo "own-only-merge: $branch did not start to merge" >&2; exit 1; }
{ git diff --no-renames --name-only HEAD; git diff --name-only --diff-filter=U; } | sort -u >"$tmp/changed"
comm -23 "$tmp/changed" "$tmp/own" >"$tmp/others"
while read -r f; do
  if git cat-file -e "HEAD:$f" 2>/dev/null; then git checkout -q HEAD -- "$f"; else git rm -qf --cached -- "$f"; rm -f -- "$f"; fi
done <"$tmp/others"
echo "own files: $(wc -l <"$tmp/own")  kept as here: $(wc -l <"$tmp/others")  to settle: $(git diff --name-only --diff-filter=U | wc -l)"
echo "deleted:"; git diff --no-renames --name-status HEAD | grep ^D || echo "  none"
