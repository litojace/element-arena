# Instagram pictures on the 2.0 cast (review only, never merged)

Made 23 Dec in a local merge of `claude/champions-2-0` (f93dce34), `claude/bosses-2-0`
(b1452621) and main; nothing pushed to either branch. To make them again:

1. A worktree of `claude/champions-2-0`, merge `claude/bosses-2-0` and `origin/main`
   (the four `skins/goldmend-*` / `svg-points.ts` conflicts: the champions side).
2. `npx tsx scripts/instagram/export-cast-2-0.ts` (the fighters' selection drawings,
   by the game's creatureSvg with the 2.0 cast on).
3. `VISUAL_CAST=polished VISUAL_PORT=4291 CHAMP=<id> npx playwright test --config scripts/instagram/playwright.config.ts scripts/instagram/kit.spec.ts`
   for each spotlight, then `POSTS=3,6,14,15 npx tsx scripts/instagram/make-posts.mjs`.

Not posted, not scheduled. Launch posts wait for the owner's yes.

## Set 2 (23 Dec, after the lead's notes)

- `LAUNCH_2_0=1` on make-posts.mjs (`make-posts-launch.patch`, against main): the
  spotlights' tag "New look · Champion spotlight", the roster's tiles larger
  (150 px, into the side margins) under "Same squad. New glow-up.", the game's
  current wordmark (`apps/site/img/wordmark-ribbon.svg`, docs/wordmark.md) in
  place of the old icon plate, and the spotlight figure clear of its tag.
- TikTok cover 3 on the 2.0 cast: `npx tsx scripts/instagram/tiktok-covers-2-0.ts`
  with `COVERS=3-mythical-skin`. Covers 1 and 2 sit on a real fight and wait for
  the moves' final head, as the battle frames do.

## Set 3: the raid bosses (31-raid-bosses)

1. Start the harness with the 2.0 cast on port 4291 (as above).
2. `VISUAL_PORT=4291 npx tsx scripts/instagram/boss-cutouts-2-0.ts`
   draws each boss with the game's own boss painters (front, at rest), once
   on black and once on white, and cuts it out with its shadow
   (`boss-matte.py`) into `instagram-clips/bosses/<id>.png`.
3. `LAUNCH_2_0=1 POSTS=31 PW_CHROMIUM=… npx tsx scripts/instagram/make-posts.mjs`
   (with `make-posts-launch.patch` applied).

Numbers and names come from the code: `RAID_BOSS_ORDER.length` (7),
`RAID_BOSSES[id].name / element / color`, and `MODE_SIZE.raid - 1` friends (3).
`boss-tiles-3x.png`: every tile at 3x, nearest-neighbour.

## Set 7 (25 Dec): account 1's "PICTURES 2.0: GO"

From `claude/game-2-0` at `add1887e3` (#320, 8062781752 and 8063075038).
- Made: the 06 Pyranda, 14 Terradon and 15 Sunbara spotlights and the 31 raid bosses, in feed, story and square (contact-sheet-7.jpg).
- Waits: the roster, which shows Glacelle and Cindrake (they wait for account 1's next small head), and the TikTok cover 3 (skins wait for a second word).
- Checks: font check and label clearance passed on every picture. The clearance check now also keeps the champion 16 px from each move row; the feed figure went from 510 to 480 px for it (Pyranda's floor shadow came within 16 px of the first row). The widened-viewBox count finds nothing outside the frame for any of the 18, in three views. final-checks/*-tops-4x.png and boss-tiles-4x.png are whole.

## Set 8 (25 Dec): Glacelle and Cindrake released

From `claude/game-2-0` at `2da006ea0` (#320, 8063770405); game code identical.
- Made: the 03 roster and the 06/14/15 spotlights, in feed, story and square (contact-sheet-8.jpg).
- Not redone: the 31 raid bosses, since Inkpurr and Cragmuff's side view are on hold.
- Checks: font check and label clearance passed. Widened-viewBox count: nothing outside the frame for all 18 champions in three views. roster-tiles-3x.png is whole. glacelle-whole-4x and cindrake-whole-4x are whole in three views. Cindrake's flame tip in side view is closed but sits a quarter of a unit inside the frame (cindrake-side-flame-tip-8x.png): whole, with no air.
- Square fixes (LEAD, 25 Dec):
  - The roster square's headline is now on one line, and the grid spans 84–995 px, one left edge with the headline, with 20 px between rows.
  - The raid bosses square's two headline lines now have the feed's spacing.
  - New check, headlineClear: the title and accent of a headline are each drawn alone, and the bake stops if they come within 6 px. Proven: the old square fails with 442 px. Every post passes in every size.

## Set 9 (25 Dec): the Plaza

From `claude/game-2-0` at `646df1ed8` (#320, 8064307236: Tidefin's Plaza paws and Cragmuff from every side); game code identical.
- Made: the 12 Plaza post (feed, story, square) from screens.spec.ts frame 10 (plaza-frame-10.png). It shows an Orb Shower, 9 champions in default looks, 3 pets, a title over every name, and no coin amount.
- Crowd change (screens-plaza-crowd.patch): Rin moved left, so with the taller 2.0 bodies its name no longer meets Sunny's and shows. Zap moved right, so the lamp post no longer covers the F of FIRST VICTORY (it did on the posted version too).
- Frames with passers-by in costumes were left out, since skins are held.
- Facts from code: PLAZA.capacity 50, ORB_SHOWER every 15 minutes; bounce pads, ball pitch, dash track and photo spot are all in plaza.ts.
- Checks: font check passed. plaza-marks-3x.png: names, titles, Tidefin's free paws, pets and the lamp posts are all whole.

## Set 10 (25 Dec): Inkpurr mended, Plaza notes

From `claude/game-2-0` at `0aaad77ed` (#320, 8064328171); game code identical.
- 31 raid bosses in all three sizes: Inkpurr's pale ellipse is now a small dark drop shrinking away (final-checks/inkpurr-puddle-4x-mended.png). boss-tiles-4x.png is whole.
- 12 Plaza from frame 05 (plaza-frame-05.png). Blaze's card wears Pyranda's avatar (ea-avatar-062) to match the fighter played.
  - The avatar library has no 2.0 redraw: these are painted portraits. claude/pictures-2-0 only refits 29 of them to their circle, with the same art (Pyranda's studded strap of the old look).
- Every two-line headline in 2.0 mode now has line-height 1.12. headlineClear now checks any two neighbouring lines: each word is grouped by its line and each line drawn alone. Proven: at 0.92 the Plaza square fails (250 px). Every post passes in every size.
- contact-sheet-10.jpg: Plaza and raid bosses in feed, story and square, plus Inkpurr's puddle at 4x.
