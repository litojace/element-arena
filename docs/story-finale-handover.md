# The finale: handover (leave this file out of the PR)

Written 28 Dec 2026, 9:30 AM PT, for whoever takes "The Eighth Note" to main.

## Where it is

- **`claude/story-finale-join`**: the finale on main `8ff9aea17a` (with #2019)
  plus trial copies of chapters 6 and 7. Tag of its base: `finale-base`
  (`0ee7c3fdd8`, only in the session's own clone: chapter 6's head, main
  `93248e58e5`, chapter 7's trial).
- **`claude/story-finale-heard-only`**: the same and one commit that takes out
  the sounds the owner hasn't heard ("If the owner hasn't answered", below).
- **`claude/story-finale-pictures`**: films and pictures, never merged.
- The script and its panels are approved; no word changes. LEAD has approved
  the prizes, the stage card, the result sheet, the stamp's gold and green,
  when the finale's stamp is shown, the three friendship rows (Pangrove
  finale-t1, Mossloth finale-t2, Auralynx finale-t3) and the Keeper's note at
  the end of the coins' row.
- The PR opens on LEAD's word, after chapter 6 (#2027) and chapter 7
  (`claude/story-chapter-7-pr`) are on main. Story stays off: neither
  `STORY_MODE_ON` nor `STORY_ENABLED`, and no finale row in `STORY_RELEASES`.

## Onto main, in order

1. Check that no "Main is red" issue is open and that LEAD has called it.
2. Fetch main. In a worktree on `claude/story-finale-join`, merge main. Chapters
   6 and 7 are there as trials, so take **main's side** wherever a file is
   theirs, and join by hand where the finale changed the same file. Expected:
   - `tests/visual/comic-reading.ts` and `story-comics-every.spec.ts`: the
     844x390 runs in Vietnamese and Spanish are also in
     `claude/story-comics-844-test`. Keep one list, `COMIC_RUNS`.
   - `tests/unit/friends-met.test.ts`: chapter 7 needs the same change
     (`voltkit` to `pangrove`); main's wins.
   - `scripts/sounds/cut-shared-notes.py`, `struck_bar.py`, `sound_cut.py`: if
     #2026 is on main, main's side whole.
   - Lists that every chapter adds a line to (cues, comics, courts, floors,
     friendships, `styles`, `story-sounds.test.ts`): both sides.
3. Prove the join: `git diff origin/main` must show the finale's own changes
   and nothing of chapters 6 or 7.
4. Cut the PR's branch from main and lay that tree on it as **one commit**
   (`git checkout <join> -- .`, then `git rm` what main no longer has, then
   this file). The two trees must be equal but for this file.
5. Number the migration (below).
6. All of unit and integration, typecheck, build, then the finale's visual
   specs and every one that this PR's shared changes touch.
7. `node scripts/merge-lane.mjs`: it will say FULL. Every push has
   `[skip ci]` in its tip commit, except the last one before the PR opens.
8. Open the PR, comment on #320, wait for verify and the 30 shards, merge,
   watch main's run **and** the Migrate run, then comment again.

## The migration's number

`supabase/migrations/20261229090000_story_finale_prizes.sql` adds the four
prizes. The rule: **its number is later than every migration on main at the
moment it merges.** Chapters 6 and 7 come first, so look again after each:

1. `git ls-tree --name-only origin/main supabase/migrations/ | tail -3`, and
   the same in the open PRs that will merge before it.
2. If any is `20261229090000` or later, `git mv` the finale's to a later one
   and change the number in `tests/integration/story-storage.test.ts`,
   `tests/unit/story-finale-prizes.test.ts` and `docs/story-rewards.md`.
3. `node scripts/check-migrations.mjs <file>` (it runs twice on an empty
   database). Once it is on main it is never edited or renamed.

## If the owner hasn't answered

The owner's page, private to them, with a yes or no for each sound:
<https://claude.ai/artifact/Dgv5paZ8qpvSuRKfpBagSz>.

| Sound                 | Yes                                                                                                            | No, or no answer                                                                                                                                                                                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Octave entrance's | Wire it in a small PR (`scripts/sounds/make-octave-entrance.py` makes it) and add its line in CREDITS ("made") | Nothing to do: the game doesn't play or ship it                                                                                                                                                                                                                             |
| "DO!"                 | Merge the join as it is                                                                                        | Merge `claude/story-finale-heard-only`'s commit with it: all ten of the finale's own recordings stay out (the eighth note, the seven held notes, Fawnfare's hum), "DO!" is the Keepers' note an octave up, the waits are silent. Reverting that one commit brings them back |

## What the PR's description must list

- **A change to every chapter's result sheet:** the pay card is tighter on
  phones held sideways (`story-results.css`: padding, row gap, 38 px pet
  tile; the goals' words balanced). With before and after pictures of
  chapters 1 and 5 at 667x375 in Spanish and Vietnamese
  (`claude/story-finale-pictures`, `results-tighter/`).
- **Every story stage with waves:** where Echoes start (`apps/server/src/spire.ts`
  hooks, `story/wave-spots.ts`).
- Shared code: `spire-court-rig.ts`, `spire-battle.ts`, `arena-scene.ts`, the
  new `battle/raid-world.ts`, `story-floor(-card).ts`, `chapter-stamp.ts`,
  `region-look.ts`, `friends-view.ts`, `comic-screen.ts` (`buildComic`),
  `shop-ui.ts` (`itemPicture` for pet looks), `reward-view.ts` (`FULL_ROW`),
  `keeper-notes.css`, `court-pictures.ts` (`pictureReady`), `story-lamp.css`
  and `comic-panel.ts` (`is-dark` gone), the unused `has-chest` rule gone.
- The Design check, the lane, and what is **not** checked: WebKit, a real
  phone, and anything still open below.

## Checked, and on what

On main `8ff9aea17a` + chapters 6 and 7 (trials) + the finale:

- Unit and integration: 13,199 passed, 1 failed (`friends-met`), fixed since
  and passed by itself. Typecheck clean.
- All 223 migrations on an empty database; the finale's twice.

On the tree before #2019 came in: the finale's comics in six languages at
667x375, Vietnamese and Spanish at 844x390, Vietnamese at 852x393, Spanish on
a desktop; story screens, map, results (74), stamps, stickers; budgets and
`match-nothing-loads`; the build. All 71 Vietnamese pages at 844x390 looked at
on sheets. No figure snaps back at the end of a walk, in any comic (computed).

Balance (share of games won by the bot, 144 games a row): Normal T1 86%, Shh
87%; Easy 85 and 83; Hard 100 and 95. LEAD: no more tuning.

## Still open

- The build and the touched visual specs on the tree with #2019: see the last
  comment on #320, or run them again.
- After the merge: durations of the new visual tests, from a green main run.
- Shh judged again in the root court. No new films until the story kit has
  read the pages with all seven Keepers in 2.0, and no new page with Lumiwick,
  Cragmuff or Inkpurr until LEAD says their looks are final.
- `finale-bump.ts`'s opening comment still says the comic isn't in
  `comics.ts`; it is.
