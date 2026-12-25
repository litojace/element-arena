# Before chapter 3's pull request opens

LEAD's word comes once chapter 2 is on main (24 Dec); merges go through the two LEADs' one line, and the full run needs a slot from LEAD.

## Done (25 Dec), on `claude/story-chapter-3` `40a9086d1`

- Main `ab0a0ba66`, chapter 2-next `1f3e506a1` and the caption kit are in; the kit's `df5f72209` and `0216b26f5` too; Inkpurr's picture is packed.
- The prizes are in `c3.ts` (stickers at 6 stars, the Inkwell frame at 12, the Keeper's title) and looked at on the chests, the Keeper's card and the results in six languages (`25-prizes/`); the trail's inputs repainted.
- "Previously" has no half moon on wide phones (`40a9086d1`, with a test).
- Green on `40a9086d1`: types, 11,337 unit and integration tests, chapter 3's 18 caption tests.
- Green on `0693b3485` (the same but for that one sky): chapter 3's comics and feet-down 41, the other story specs and match-nothing-loads 617, chapter 3's stage cards 72, performance 16; raids outside story mode the same as main `ab0a0ba66` in 126 of 126 seeded fights.
- The finale's check that a soft lettered sound covers no face (`31423c45b`), run over chapter 3's comics: 40 of 40. The check itself stays the finale's.
- All 17 comics filmed again, in Vietnamese and English, and compared with the films before the merge (`23-clips-with-sound/`).

## Still to do

1. When chapter 2's PR is on main (LEAD, 25 Dec), take its head in one merge with the newest main. Its number is `d36a782dd` (main `015fdadd4` in it), then one more with main (`claude/story-chapter-2`), unless CI makes it change. A dry run (25 Dec) clashes in two files only: `backdrops/shallows.ts` (keep `nearNight`, with `NIGHT_NEAR = nearNight(-1170, 1.25)`; the kit joined it so on its trial `87954c89d`, but do not copy that file: chapter 2 changed its "shallows-road" entry after it) and `tests/visual/durations.json`. Then pack the sticker sheet and repaint the trail. New in it and worth a look on my pages: shadows under each foot (`cast/foot-shades.ts`) and Tidelotl's own shadow, in the comics Tidelotl is in (boat, opening).
2. Newest main in; types, units, the story specs the merge touches, the performance specs alone on one worker, `raidall.sh` against that main.
3. `node scripts/merge-lane.mjs`, the blanks in `pr-chapter-3.md`, the last commit without `[skip ci]`, a note on #320, and a slot from LEAD.

Chapter 3 has no migration of its own.
Account 1's: the Inkwell frame's tail shows a small dark corner inside the ring where no portrait covers it (#320, comment 8067826667); #1737 is the open fix.
