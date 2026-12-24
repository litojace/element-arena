# Before chapter 3's pull request opens

LEAD's word comes once chapter 2 is on main (24 Dec). Then, on `claude/story-chapter-3`:

1. Merge the newest main and chapter 2's merged head. On 24 Dec, main `470464eae` clashed with `9a6323479` in two files: `apps/client/src/story/world/trail/painted/inputs.json` and `tests/visual/story-keeper-phase.spec.ts`.
2. In `packages/shared/src/story/chapters/c3.ts`, the 6-star chest gives the chapter's stickers (#1578): `items: [{ id: stickerPackOf("c3").item, since: <the chapter's since> }]`, `stickerPackOf` from `../../stickers.js`. No migration, picture or words: they are on main. `tests/unit/stickers.test.ts` fails without it. Look at the chest's card in the six languages.
3. The finale's check that a lettered sound never covers a face or an ear, over chapter 3's comics.
4. The performance specs, alone, on one worker.
5. The prize migration, if the chapter has one, named after main's newest.
6. `node scripts/merge-lane.mjs`, the blanks in `pr-chapter-3.md`, the last commit without `[skip ci]`, a note on #320.
