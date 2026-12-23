# Tools for chapter 5's review pictures

Kept here so that a fresh container can take the pictures again. Never merged.

- Copy `zz-pages.spec.ts.txt` to `tests/visual/zz-pages.spec.ts` in a checkout of
  `claude/story-chapter-5-comic` (never commit it there).
- `allpages.sh <out> <runs> [comics]`, for example `en:667x375,vi:852x393`: checks and
  shoots every page. "passed" must show for each comic; ALLDONE alone proves nothing.
- `batch7.py`: the labeled sheets and `LIST.md`. `look.py`: many pages on one sheet.
- `takewords.py`: puts the languages session's settled lines into the word files.
- `lines.sh <out.tsv> <runs>` (with `zz-lines.spec.ts.txt` in tests/visual) writes every
  bubble's lines as drawn; `breaks.py <out.tsv>` lists where they break; `holdwords.py`
  holds the Vietnamese words of its list together.

## Still open (LEAD, 23 Dec)

- Chinese, Japanese and Korean over all 14 comics. (Vietnamese and Spanish at
  667x375 were looked at on 1624d0666.)
- 852x393 and desktop once more on the final head.
- The seven known red unit tests (four in story-trail-paint, story-briefing-line,
  story-why, story-win) must be green or explained before the pull request.
- No pull request until chapter 2's comic is on main and LEAD writes.
