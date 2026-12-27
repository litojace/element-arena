# Reviewed story lines: Spanish, Chinese, Japanese, Korean

A data-only branch, never merged. `lines.json` holds the lines to change (old, new, why, its keys and its chapter); `apply.py` puts them in by key.

From the root of your checkout, after fetching this branch:

    git show origin/claude/story-words-notes:story-words/apply.py > /tmp/apply.py
    git show origin/claude/story-words-notes:story-words/lines.json > /tmp/lines.json
    python3 /tmp/apply.py /tmp/lines.json c5
    npx prettier --write <changed files>

Parts: c1 to c7, finale, ui. Chapters 1 to 3, the interface words and the Lobby lines go to main in the lead's own PR. "CHANGED SINCE" names a line whose text is newer than the one reviewed: compare the two and choose.
