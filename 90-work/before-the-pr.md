# Before chapter 3's pull request opens

LEAD's word comes once chapter 2 is on main (24 Dec). LEAD prefers one merge, after chapter 1's comic (#1656) has landed, over taking chapter 2's head early. #1656 is on main since 25 Dec; next is chapter 2's head with main in it (asked for on 25 Dec, 05:55 UTC). Then, on `claude/story-chapter-3`:

1. Merge the newest main and chapter 2's merged head (its checked head on 24 Dec, 17:21 UTC: `7ac412c3d`, with the stickers and chapter 1's comic `69372118c` in). On 24 Dec, main `470464eae` clashed with `9a6323479` in two files: `apps/client/src/story/world/trail/painted/inputs.json` and `tests/visual/story-keeper-phase.spec.ts`.
   Chapter 2 packs the Keepers' pictures: pack Inkpurr's too (`python3 scripts/keeper-paint/pack.py inkpurr`; `keeper-art.test.ts` fails on an unpacked one). `startsChapter` is `startsStory` there: only chapter 1's opening says "How it all starts".
   The caption kit (`claude/story-caption-kit`, `dfaac6bf4`; the owner approved its pictures on 25 Dec, by the kit's word) comes in with chapter 2's head. In conflicts keep the kit's `.sc-caption`. Then, from the kit's session:
   - `df5f72209` (`claude/story-captions-ch3`, one commit on `2e916bb99`; read and right): two cameras, Duskveil's lantern `keepClear`, a moonless "Previously";
   - `0216b26f5`: name plates' side out of `arena-scene.ts`, which is over its size cap without it (needs #1700, on main);
   - run `story-captions.spec.ts -g "ch3's captions"` and `story-comics-every` for ch3; if a page fails, move its camera or bubbles, never the caption; add the 18 caption tests' times to `durations.json`; film the changed pages again.
2. In `packages/shared/src/story/chapters/c3.ts`, the 6-star chest gives the chapter's stickers (#1578): `items: [{ id: stickerPackOf("c3").item, since: SINCE }]`, `stickerPackOf` from `../../stickers.js`. No migration, picture or words: they are on main. `tests/unit/stickers.test.ts` fails without it. Look at the chest's card in the six languages.
3. #1670 (chapters 2 to 7's frames and titles) is on main since 25 Dec (`5b945b917`), its rows in production by its session's word. Once main is in this branch, in the same `c3.ts` (the server refuses a reward whose database row is missing):
   - `KEEPER` also gives `titles: [{ id: KEEPER_TITLES.c3.title, since: SINCE }]` ("Inkpurr's Bestie"), from `../keeper-titles.js`;
   - the 12-star chest also gives `items: [{ id: STORY_FRAMES.c3.id, since: SINCE }]` (`inkwell-frame`), from `../../journey.js`.
   Look at the title on the Keeper's results and the frame on the chest's card, in the six languages.
4. Run `npx playwright test --config scripts/trail-paint/playwright.config.ts` once after both changes to `c3.ts` and commit `painted/inputs.json`: the chapter file is one of the trail's inputs, so its fingerprint changes even when no picture does.
5. The finale's check that a lettered sound never covers a face or an ear, over chapter 3's comics.
   And chapter 2's `story-comic-feet-down.spec.ts` (58e1acac0: a villager's held wave or victory hops once, then stands). Look at ch3.wick-lit "catches" again, where Glim hung in the air at the page's end, and at every page with a wave or a victory: gardener, opening, row (two), workshop. The film the owner has still shows the old Glim: film that page again.
6. The performance specs, alone, on one worker.
7. No migration of its own: the stickers' rows are on main, the frame's and title's come with #1670.
8. `node scripts/merge-lane.mjs`, the blanks in `pr-chapter-3.md`, the last commit without `[skip ci]`, a note on #320.
