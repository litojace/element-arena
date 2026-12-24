#!/usr/bin/env python3
"""Lines only <branch> has that the final tree lost, wherever they were
written: in a commit or while settling a merge.

    lost-lines.py <branch> <final> <other ref>...

<final> is a commit, or "." for the worktree as it stands. A line counts when
it is in the branch's file, not in the final tree's file, and never was in
that file's history on the other refs (there it was dropped on purpose).
Pictures that only the branch has are listed too. Exit 1 when anything is lost.
"""
import re
import subprocess
import sys
from pathlib import Path


def git(*args, check=True):
    run = subprocess.run(["git", *args], capture_output=True)
    if check and run.returncode:
        sys.exit(f"lost-lines: git {' '.join(args)}: {run.stderr.decode().strip()}")
    return run.stdout if not run.returncode else None


def in_final(final, path):
    if final != ".":
        return git("show", f"{final}:{path}", check=False)
    file = Path(path)
    return file.read_bytes() if file.is_file() else None


def lines(blob):
    return [s for s in (l.strip() for l in blob.decode(errors="replace").splitlines()) if s]


def history(others, path):
    """Every line the other refs ever had in this file."""
    log = git("log", "--format=", "-p", "--cc", "--no-renames", *others, "--", path)
    had = {re.sub(r"^[+\- ]{1,2}", "", l).strip() for l in log.decode(errors="replace").splitlines()}
    for ref in others:
        had.update(lines(git("show", f"{ref}:{path}", check=False) or b""))
    return had


def blob_known(others, path, blob_id):
    raw = git("log", "--format=", "--raw", "--no-abbrev", "-m", *others, "--", path)
    return blob_id in raw.decode()


def lost_in(branch, final, others, path):
    mine = git("show", f"{branch}:{path}", check=False)
    kept = in_final(final, path)
    if mine is None or mine == kept:
        return []
    if b"\0" in mine[:8000]:
        blob_id = git("rev-parse", f"{branch}:{path}").decode().strip()
        return [] if blob_known(others, path, blob_id) else ["(a picture or sound only the branch has)"]
    still = set(lines(kept or b""))
    gone = [l for l in lines(mine) if l not in still and re.search(r"\w", l)]
    if not gone:
        return []
    had = history(others, path)
    return [l for l in dict.fromkeys(gone) if l not in had]


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    branch, final, *others = sys.argv[1:]
    base = git("merge-base", branch, others[0]).decode().strip()
    changed = git("diff", "--no-renames", "--name-only", "-z", base, branch).decode().split("\0")
    total = 0
    for path in filter(None, changed):
        if gone := lost_in(branch, final, others, path):
            total += 1
            print(f"{len(gone):4} {path}")
            for line in gone:
                print(f"       {line[:150]}")
    print(f"{total} files hold lines only {branch} has, missing from {final}")
    sys.exit(bool(total))


main()
