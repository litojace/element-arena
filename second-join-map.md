# Map for the second join of main into 2.0

Read from a trial merge of main 2ce0e8293 (#1666, #1920) into the first join
(1d1b7510c). LEAD names the final main commit; run this again first, for what
later PRs add: `git merge-tree --write-tree --name-only HEAD <main>`.

Rule for the Keepers: 2.0's drawing wins, main's story poses go onto it.

## The 25 conflicts

| File | Who wins, and why |
| --- | --- |
| `animation/controller.ts` | Both: 2.0's `armsLow`, main's `reach` and `offer` |
| `animation/rig.ts` | 2.0's redesign branch first. Main's `reach`/`offer` belong in it too: a redesigned champion's limbs go through `swingLimbs`, so adding to `armL`/`armR` afterwards has to be looked at (Astrabun holding its mallet out) |
| `boss-snoozaku-rig.ts` (6) | 2.0's sheet, page and `build`; put main's `pose` option and `nap` through it. Main's CLOSE atlas repaints version 1 twice as sharp: 2.0 ships a page, so follow what 2.0's Inkpurr/Tidelotl comic rigs do for a close view, and drop the version 1 close atlas if it is not needed |
| `boss-snoozaku.ts` (2) | 2.0's shape; add main's `nap` (asleep without being beaten) and check 2.0's pose has a curl to use for it |
| `raid-somnara-art.ts` (2) | 2.0's `Lingering` life; main's imports and `nap: m.nap`. `hurt` stays `life.hurt` |
| `story/comic/cast/champion.ts` | Both imports: 2.0's `emptied`, main's `FIGURE_MIDDLE`, `tiltOf` |
| `story/comic/comic-actors.ts` | One Pick with both: `gaze` and `arms` |
| `story/comic/comic-panel.ts` | Both: main's `afloat` and `blinkOff` lines, then 2.0's `a.who === "you"` or its own shadow test |
| `story/comic/comic-types.ts` | 2.0's `AnyMood`, `gaze`, `gazes`; add main's `afloat` |
| `story/stickers/paint/sticker-art.ts` (2) | Main moved the placing into `place-figure.ts`, 2.0 changed it in place (`without`, `STICKER_MARGIN`, `drawKeeper` through the 2.0 designs). Keep main's split, carry 2.0's changes into `place-figure.ts` |
| `story/story-results.ts` | Deleted in 2.0, stays deleted. Main's only change (the Keeper's note in the first clear's pay, `noteWon`) goes into 2.0's results screen |
| `tests/visual/story-keeper-phase.spec.ts` | 2.0's `settled`, plus the note expected in 2.0's results markup (`.story-pay` is the old screen's) |
| `i18n/lines.ts`, `i18n/locales/{es,ja,ko,vi,zh-Hans}.ts` | Both: `storyintro` and `storynotes` |
| `themes/poster/theme.css` | Both imports |
| `plaza/painted/inputs.json`, `stickers/painted/inputs.json`, `trail/painted/inputs.json` | Neither by hand: paint again |
| `docs/localization.md` | Both rows |
| `docs/story-stickers.md` (2) | 2.0's words on designs and "When a Keeper is redrawn"; main's list of eight Keeper stickers and `place-figure.ts` |
| `scripts/comic-clip/comic-clip.spec.ts` | Both notes: MOTION, and "the last one, where it has fewer" |

## Merges cleanly, but draws a version 1 Keeper

- `story/comic/cast/snoozaku-rig.ts` (new): poses the fight's rig by version 1
  names (`trunk: "up"`, `mouth: "flat"`, `wisps`). Check that 2.0's Snoozaku
  has each piece named; `sticker-keepers.test.ts` shows how. Its `REST` and
  `SIZE` were measured on version 1.
- `scenery/paint/prismell-shape.ts` (new): `drawPrismellStill`. Repaint through
  `keeper-figure.ts`, as `snoozaku-shape.ts` does now.
  `story-scenery.test.ts` catches imports of `boss-*-paint|art` only, and this
  one imports `boss-prismell`: widen the test.
- `scenery/paint/heights-*.ts`: not read. Look for Snoozaku in them
  (`heights-nightmare`, `heights-dream`, `heights-outline`).
- `story/keepers/snoozaku-dream-art.ts`, `-pieces.ts`: drawn over the raid's
  floor; see whether they fit 2.0's court and Snoozaku's size there.

## Paint again

1. `keeper-art/painted/snoozaku*` (new on main, version 1).
2. Stickers `c5-no-photos` (Prismell), `c6-hah` (Lumiwick), `c7-sigh` (twins),
   then all, since their inputs change; look at each of main's 12 new ones.
3. The story places with a Keeper in them, and the trail (`trail-c4-*`).
4. The Plaza (`scripts/plaza-paint`). Main drops `plaza-fountain-mist.webp`:
   the mist is white again for every player. `plaza/` and `hub-art/` change on
   main's side only, apart from the inputs hash; add nothing there.

## Then check

Unit, lint, build; `story-keeper-phase`, `story-results`, `results-*`,
`sticker*`, chapter 4's comics and trail; Snoozaku's raid; match budgets. Look
at the Keeper's note on 2.0's results screen in Spanish and Vietnamese at
667x375. Main adds the migration `20261227010000_later_story_stickers.sql`.

## Story stickers (from the stickers session, 27 Dec, 1:32 PM PT)

Resolved files: `claude/backgrounds-2-0`, commit `ae1f6d61a12955efdc9e6e4a24874f49434eb99e`
(tried with main 507b2c281 into 2.0 538db4ec3). Never merge that branch; copy from it in the join:

    git checkout ae1f6d61a -- apps/client/src/story/stickers/paint apps/client/src/story/stickers/painted scripts/sticker-paint docs/story-stickers.md

Check first that nobody changed them since: `git log --oneline 507b2c281..origin/main -- <those paths>`
and `git log --oneline 538db4ec3..origin/claude/game-2-0 -- <those paths>`.

Then run `npx vitest run tests/unit/stickers.test.ts tests/unit/sticker-keepers.test.ts`. Red on a
champion, a Keeper or "a sticker's drawing changed" (likely Prismell, #1969): paint again with
`npx playwright test --config scripts/sticker-paint/playwright.config.ts` (about 10 minutes), look at
the pictures, commit `story/stickers/painted/`.

Not checked by them: the sticker visual specs.

## story-results.spec.ts and #1974 (LEAD, 27 Dec, 6 PM PT)

#1974 is on main (c20f64695). In the join, 2.0's `tests/visual/story-results.spec.ts` needs `rememberDelays(page)` before the page opens, and `window.__askedDelays.get(star)` in place of `getAnimations()[0]`. Do it in the join itself; the stickers session makes no PR for it.

Already on 2.0: #1977, #1991 and #1994 (`match-nothing-loads.spec.ts`, `results-read.ts`, `results-stage.spec.ts`, `picture-sheet.spec.ts`, chapter 3's roof). Keep 2.0's side of those. #1951 (on main) cures chapter 3's boat page in Vietnamese: run `story-comics-every` for chapter 3 after the join.

## Chapter 2: Tidefin and the king are no longer related (LEAD, 28 Dec, 3:47 AM PT)

2.0 drops that joke (Tidelotl's session changes four lines on `claude/boss-tidelotl-own`). Its payoff line is only on main: `story.ch2.twin.tidefin` (openings.ts, c2-t1). In the join, change it on 2.0:

- vi: "Hai đứa mình chắc chắn là họ hàng."
- es: "Seguro que somos familia."
- ko: "우리 분명히 친척이네요."
- zh-Hans: "我们肯定是亲戚。"
- English and Japanese stay as main has them.

## New on main since this map (LEAD, 28 Dec)

#2010 (the rule for bubbles that hang over), #2013 (the pond's water: **repaint `plaza/painted` after the join**), #2014, #1552. The conflicts above were mapped before these: map again against the commit LEAD names.

## Cragmuff's crystals: keep `outlineWidth` (LEAD, 28 Dec, 9:07 PM PT; issue 320, comment 8174687680)

Only if #2047 (the story's finale) is in the main commit LEAD names; it was still open when this was written. It adds the helper `outlineWidth` to `apps/client/src/boss-cragmuff-art.ts`, used by `crystalPoint`: a crystal's outline is never thinner than one pixel, since each Chromium draws a thinner one its own way.

- 2.0's Cragmuff still uses `crystalPoint` (checked 28 Dec: lines 1698, 1785, 2362). If it still does at the join, keep the helper.
- The Keepers' picture of Cragmuff (`story/keeper-art/painted/`) is painted from that file, so repaint it after the join and look at it: `KEEPERS=cragmuffRaid npx playwright test --config scripts/keeper-paint/playwright.config.ts`
