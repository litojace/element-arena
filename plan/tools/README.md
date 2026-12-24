# Joining a story branch to main without losing or reverting anything

For chapters 5, 6 and 7, whose branches once took in other chapters' files and
backed them out. Needs git 2.38 or later. Copy the three files out of the
repository first: the work happens on another branch.

In this order, with `$BRANCH` your comic branch, `$SESSION` the session id in
your commits' `Claude-Session` line, and a new branch from main checked out:

    BASE=$(git merge-base origin/main $BRANCH)
    own-only-merge.sh $BRANCH $SESSION $BASE [path...]
    python3 lost-lines.py $BRANCH . origin/main
    # settle the conflicts, then again:
    python3 lost-lines.py $BRANCH . origin/main
    python3 silent-reverts.py $BASE $BRANCH $SESSION <file with paths>

1. **own-only-merge.sh** merges, uncommitted, and puts back every path that
   your own commits never touched. It is a real merge, so in your files the
   lines written only while settling an earlier merge are kept. Picking
   commits one by one loses those. More than one session wrote the branch?
   Join their ids: `'session_A\|session_B'`.
2. **lost-lines.py** compares the final tree with your branch: each line only
   your branch has, wherever it was written, that the final tree lost. This is
   where a file you changed _only_ inside a merge shows, since step 1 puts it
   back. If such a line is yours, run `git merge --abort` and step 1 again
   with that path at the end. Lines you mean to drop show here too: read them.
   Other refs can follow `origin/main` when their files matter.
3. **silent-reverts.py** is the other way round: lines of main that go away in
   shared files, with no conflict, though none of your commits removed them.
   Give it a file that lists the shared paths that merged cleanly.

Then, always: `git diff --no-renames --name-status origin/main`. No D, and
every M is one you mean.
