# Chapter 5: how its pull requests are made

Written 24 December against main `7843e678f`, the comic branch `1953775d4`
and the trial `b02addad7`. Nothing here starts before the LEAD calls it.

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

A path that chapter 5's own commits never touched stays as main has it.
`own-only-merge.sh` does it: it lists the paths of this session's own commits
(439), merges without committing, and puts every other path back.

    git switch -c <new branch> origin/main
    own-only-merge.sh origin/claude/story-chapter-5-comic \
      session_01GGURqTgAkEUUjyT3H8QsCW $(git merge-base origin/main <comic>)

Dry run on `a328fdccf`: 123 paths kept as they were, none deleted, no path
changed that is not chapter 5's, 55 conflicts left to settle.
The commits picked from other sessions touch only chapter 4's and the kit's
files, which main will have, and `chapter-5-gray.ts`, which is chapter 5's.

A clean merge can still take back lines inside a shared file.
`silent-reverts.py` lists lines that go away though no commit of chapter 5's
removed them. Dry run over the 26 shared files that merged cleanly: two.
`raid-prismatail-art.ts` is right (that code moved to `art/glare-eye.ts`);
`plaza.inputs.json` is a hash that painting writes again.

## Order

1. #1656 and chapters 1 to 4, with their trails, are on main. The LEAD writes.
2. Sounds, then backdrops, each with the shared files of chapters 2 to 4 on
   main.
3. Stages and trail in one pull request.
   - The stages' files are the same on both branches.
   - The trail: its 7 commits one by one: `6b8ab32b6 de560e984 18111443c
e246b3917 ed83e6651 e558f35d8 6abbb5180`. By hand: `prop-paint.ts`,
     `scene-specs.ts`, `trail-props.ts` (PLACE_SHAPES), `trail-scenes.ts`,
     `lands.ts`.
   - The evening: `lands.ts` `c5: { ...PROMENADE_EVENING, before:
PROMENADE_LAND }` and `trail-turns.ts` `c5: "c5-t8"`; a `c5` row in
     `story-trail-turn.spec.ts` (PLACES).
   - The flower boxes: chapter 4's ring test fails for chapter 5 with 8 of
     them, 3 of those half under a small comic's ring (15 to 19 units from
     its middle, 66 wanted). Move them in `promenade/scenes.ts`; no entry in
     RING_KNOWN.
   - The third far house on each side of the rainbow looks partly cut: the
     gray band hides its middle. Fix it here (LEAD, 24 December).
   - The lamps a touch closer to the accepted pink-warm tone, only if it
     doesn't fight chapter 3's shared lamplight (`paint/night.ts` stays as it
     is). Before: `trail/turn-trial/lamps-accepted-then-chapter-3-light.png`.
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
2. `silent-reverts.py` over the shared files; read each line it prints.
3. The same key or line twice: typecheck, and look at the diff of `en.ts`.
4. `story-scenery` and `story-trail-paint` tests; paint only what they name.
5. The whole unit suite. Today's nine known red tests wait for chapters 2 to
   4 (words, painted trails, the calm lists): green or explained.
6. Every page, six languages at 667x375; 852x393 and desktop on the final
   head.
7. `node scripts/merge-lane.mjs`, then ask for a slot.
