# Chapter 5: how its pull requests are made

Written 24 December against main `7843e678f`, the comic branch `1953775d4`
and the trial `b02addad7`. Nothing here starts before the LEAD calls it.

## 25 December: main with chapter 1 (`2a6f4bebb`) is in the comic branch

- `claude/story-chapter-5-comic` holds it from `fd8514888` on. 30 files
  conflicted: 18 of chapter 5's, settled as below; 12 of others', taken from
  main whole (`c1-*.ts`, `arena-scene.ts`, `localization.md`,
  `network-performance.md`, `story-stages.test.ts`, `rig-restart.test.ts`,
  `story-keeper-phase.spec.ts`). Chapters 2 to 4's lines in those 12 come back
  with their own pull requests.
- **A branch cut from main cannot compile yet** (tried): chapter 5 needs files
  of chapters 2 to 4 (`night.ts`, `gardens-build.ts`, `plaza-view.ts`, their
  stages, lines and Keepers), and its trail needs the shared `land.ts`,
  `lands.ts` and `vale/`. So the pull request's branch is cut once those three
  are on main.
- **For the tools, BASE stays `3f67cdf9d`** (the merge base before this
  merge): counted from the new merge base, chapter 5's older commits would not
  be seen as its own.
- **The trail's branch keeps no main.** It is only a store for the trail's
  final files, `055a91439`; the joined story `006283445` holds the same files,
  byte for byte. `story-side-cards.spec.ts` goes with it: its helper
  `story-trails-open.ts` comes with chapter 4.
- **Chapter 7's caption test** (`story-captions.spec.ts`) comes later: run it
  over chapter 5 before the pull request. Its one find, `ch5.dusk` page
  `note`, is mended.
- **Sounds:** one pull request for chapters 5 and 7, on chapter 7's branch
  (LEAD, 25 December). None from here; leave the files out once it is on main.

## The trap, checked

Joining `claude/story-chapter-5-comic` into chapters 1 to 4 (the trial's
`a328fdccf`) with a plain merge, replayed with `git merge-tree`:

- 102 files conflict; 47 of them no commit of chapter 5's ever touched.
- 41 files are deleted and 29 put back to old versions, with no conflict
  shown. Chapter 5's commits touched none of the 70.
- 6 old files come back that chapter 1's trail has since moved to
  `paint/vale/`: `paint/props/{banner-post,built,coliseum,materials,rocks}.ts`
  and `paint/trail-land.ts`.

## The rule

A path that chapter 5's own commits never touched stays as main has it. The
tools and how to use them: `tools/README.md` (chapters 6 and 7 may use them
too).

Dry run on `a328fdccf`: 123 paths kept as they were, none deleted, no path
changed that is not chapter 5's, 55 conflicts left to settle.

**Lines written only inside a merge** (chapter 7's warning, 24 December):

- 28 of chapter 5's files hold such lines. The merge keeps them; picking the
  commits would lose them.
- 138 more paths were changed only inside this session's merges, so the merge
  puts them back. `lost-lines.py` finds no line of chapter 5's in them. Of all
  the branch's lines, 12 in 5 files are neither in the dry run nor in the
  history of chapters 1 to 4: old wordings of others' lines (the store
  listing, `sound_cut.py`, `arena-scene.ts`, a comment in `tidelotl.ts`) and
  chapter 3's `c3-to-translate.ts`, which its own file says goes once the
  words have come.
- The 7 trail commits are picked, so they were checked apart, on the trial:
  nothing under `paint/promenade/` is lost.
- The stages', sounds' and backdrops' branches hold nothing of chapter 5's that
  the comic branch lacks.

**Lines of main taken back inside a shared file:** two, over the 26 shared
files that merged cleanly. `raid-prismatail-art.ts` is right (that code moved
to `art/glare-eye.ts`); `plaza.inputs.json` is a hash that painting writes.

## Order

1. #1656 and chapters 1 to 4, with their trails, are on main. The LEAD writes.
2. Backdrops (the sounds go in with chapter 7's), with the shared files of chapters 2 to 4 on
   main.
3. Stages and trail in one pull request.
   - The stages' files are the same on both branches.
   - The trail: its 8 commits one by one: `6b8ab32b6 de560e984 18111443c
e246b3917 ed83e6651 e558f35d8 6abbb5180 055a91439`. By hand: `prop-paint.ts`,
     `scene-specs.ts`, `trail-props.ts` (PLACE_SHAPES), `trail-scenes.ts`,
     `lands.ts`.
   - The evening: `lands.ts` `c5: { ...PROMENADE_EVENING, before:
PROMENADE_LAND }` and `trail-turns.ts` `c5: "c5-t8"`; a `c5` row in
     `story-trail-turn.spec.ts` (PLACES).
   - Done in `055a91439` (LEAD, 24 December), pictures in `trail/planters/`:
     the flower boxes out of the rings (one gone, at ch5.doorstep; its commit
     message says two), no half houses by the rainbow, rosier lamp pools.
     `paint/night.ts` is as it was; no entry in RING_KNOWN.
   - Then paint again, and send the LEAD the lamps before and after, the far
     houses, and the one-second change as a clip.
4. The comic, once chapter 2's is on main.

The prizes, in `packages/shared/src/story/chapters/c5.ts`, only once #1669
(sticker packs) and #1670 (frames, titles) are on main: the server refuses a
prize whose row is missing (issue #320, comments 8034548666 and 8034767924).

- 6-star chest: `stickerPackOf("c5").item`, as chapter 1's.
- 12-star chest: `STORY_FRAMES.c5.id`.
- The Keeper's first clear: the title `KEEPER_TITLES.c5.title`.
- Each with chapter 5's `since`, the content version it comes in (5).

Not picked: the two 120 Hz commits. Main is merged only after #1656.

## Settled by hand

- `rig.ts`, `en.ts`, `comic-panel.ts`: main's lines came twice; one copy.
- `comic-actors.ts` (inOwnLook, hasMoreOn): chapter 5's `stars` and chapter
  3's `light`, both.
- `pet-guest-rig.ts`: chapter 5's `closed` with chapter 4's still STANDING.
- `comic-timing.ts` (fall): chapter 5's `if (ms < fall.at) alpha = 0`.
- `releases.ts`: STORY_CONTENT 5, the chapter unreleased, the switches off.
- `story-comic-calm.test.ts`: both lists. `keepers.ts`, `keeper-views.ts`,
  `catalog.ts`, `comics.ts`, `sets.ts`, both `index.ts`: every entry.
- `dozy-heights.ts`, the chapter 4 pages, `tidelotl.ts`, `snoozaku.ts`: main's.
- `painted/*.inputs.json`: never by hand; paint what the tests name.

## Before asking for a slot

1. `git diff --name-status origin/main`: no D; every M is in the own list.
2. `lost-lines.py` against `1953775d4` (or the newer head), then
   `silent-reverts.py` over the shared files; read each line they print.
3. The same key or line twice: typecheck, and look at the diff of `en.ts`.
4. `story-scenery` and `story-trail-paint` tests; paint only what they name.
5. The whole unit suite. Without chapters 2 to 4, 15 tests in 8 files are red
   (their words, stages, stickers, calm lists and trails, and chapter 5's own
   trail). All 15 are green on the joined story `006283445` with this branch
   merged in.
6. Every page, six languages at 667x375; 852x393 and desktop on the final
   head.
7. `story-comic-rig-game.spec.ts -g "ch2.pearls stand"`, ten times: it failed
   3 times in 6 on `8828968dd` and never in 13 on the joined story (LEAD, 25
   December: leave it, run it again on the PR's branch).
8. Send the LEAD `comic/after-main/` (the two pages changed after the comic
   was accepted) with the trail's pictures.
9. `node scripts/merge-lane.mjs`, then ask for a slot.
