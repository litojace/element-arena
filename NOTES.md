# Chapter 6: notes for its PR

**Now (28 Dec): the PR branch is `claude/story-chapter-6-pr`, head 7c17c864c0,
on main bc7996b59.** Its state is in the last section, "On main"; the PR's
text is `PR.md`. What is between is the record of how it got there.

For whoever opens or reviews the PR of `claude/story-chapter-6`. Written on
23 Dec 2026, at `dd7525d5e` (main is in, through chapter 1's branch
`9db53b2ba`). This branch is data only and is never merged.

## Must be green before the PR

On 5cbcbe990 (main 2a6f4bebb merged in, 25 Dec): unit 10,085 pass and 13 fail,
integration all pass. The 11 below, and two that came with main: the last two
rows. Run them again once the branch each waits for is in.

| Test                                                                                          | What fails                                                                       | What it waits for                                          |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `story-catalog`, "holds to every rule"                                                        | `c6` has order 6 as the fourth chapter, and doesn't open after the one before it | the rows of chapters 4 and 5                               |
| `story-hum-lights`, "burn in their Keepers' elements, in the order of the story"              | the fourth light is `emberwing`, not `somnara`                                   | the rows of chapters 4 and 5                               |
| `story-briefing-line`, "names every stage of the catalog, in every language"                  | chapters 2 and 3 have no `story.name.*` here                                     | the newest chapters 2 and 3                                |
| `story-why`, "is said for every stage, in a line of at most 80 characters"                    | chapters 2 and 3 have no `story.why.*` here                                      | the newest chapters 2 and 3                                |
| `story-win`, "is said for every Keeper of the catalog, in every language"                     | `c2-t8`, `c3-t8`                                                                 | the newest chapters 2 and 3                                |
| `story-comic-cast`, "has no guest that no panel draws"                                        | `tidelotl`                                                                       | chapter 2's comics                                         |
| `story-comic-cast`, "keeps each name under a fighter inside the panel, first shot to last"    | `ch3.opening/gardens`                                                            | the newest chapter 3                                       |
| `story-scenery`, "shows every picture that is painted"                                        | 32 pictures of `shallows-*` and `gardens-*`; none is chapter 6's                 | the newest comics of chapters 2 and 3                      |
| `story-trail-paint`, "puts every stop of every chapter in a scene of its own place"           | stops the trail has no scene for, `ch2.opening` first                            | the trails of chapters 2, 3 and 6                          |
| `story-trail-paint`, "ships a far layer and a ground for every chapter, and nothing else"     | `trail-c2-*`, `trail-c3-*`, `trail-c6-*`                                         | the same                                                   |
| `story-trail-paint`, "are of the painters, layout and chapters as they are now"               | the fingerprint                                                                  | one repaint, when every trail is on one branch             |
| `stickers`, "comes with each chapter's first star chest"                                      | `stickers-c2` first, then c3 and c6                                              | the newest chapters 2 and 3; chapter 6's own pack is #1669 |
| `story-comic-calm`, "with Reduce motion, leaves out only pictures that are motion themselves" | three pictures of `ch3.opening`                                                  | chapter 3's entries in the list; chapter 6's are in        |

The Encores were measured at `0722daefc`, before main came in. What came in
with it (`apps/server/src`, `packages/shared/src`) touches only Prismell's
mirrors, High Tide's timing and Cragmuff's lines: nothing chapter 6 fights
with, so they were not measured again.

## Visual checks

| Specs                                                                                                             | At          | Result                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------- |
| the story group                                                                                                   | `37ebb33b7` | 428 passed, 2 failed: `ch3.opening` (chapter 3's branch has it), and a `ch6.wall` case fixed in `d5bff5d0d` and green since |
| the raid group                                                                                                    | `37ebb33b7` | 151 passed                                                                                                                  |
| `story-why`                                                                                                       | `37ebb33b7` | 246 passed, then the container restarted on the last; the last group ran again, 24 passed                                   |
| every page of chapter 6 read through, `story-comic-rig-game`, `story-a-place-to-land`, `story-chapter-6-briefing` | `a302f6f6d` | 132 passed                                                                                                                  |

## Where everybody stands

`docs/story-chapter-6.md` has each backdrop's eye line, open floor and the foot
of what stands on it. `comics/feet/` has the group pages with a line under each
row at three sizes, and eight pages before and now. Kept on purpose:

- `opening / one-question`: "you" stands at 9, alone and without the tag. The
  open ground in the wide view ends at 10; above that is a cliff.
- `ring / nine`, `did-nine` and `oldRing / not-it`: 28 and 40, more than 7 above
  the front row. That floor is seen from higher up, and they stand in the
  middle of the ring and at its far side, smaller by as much.
- `wall`, first three pages: Cindrake stands on a rock.
- `promise / argument`: Pyranda is cut at the head, looking at the storm.

Chapter 5's automatic feet check (`comic-feet.ts` at 914a830f9), run as a
temporary copy over all 15 comics at 667x375, 852x393 and 1440x900: nobody who
stands is wrong. It lists only Lumiwick in the air (`where-it-hides`,
`youre-late`, `comes-down`) and Granny Maple in the chair, who need its `on`
when the shared code arrives.

## Shadows

Everyone over ground that shows has one: Lumiwick `floats` over the terrace and
the square. Which way each backdrop's light falls, and who has no shadow and
why: `docs/story-chapter-6.md`, "Light and shadows". The line sheets in
`comics/feet/` are from `91fc1fa6a`, before these shadows.

## Changes to shared comic files

- `comic-actors.ts`: `facingsOf`, `uniquePoses` (a figure that turns was drawn
  as a missing texture).
- `cast/champion.ts`: `poseAssets`. `cast/thing-in-hand.ts`: a thing keeps its
  place when its panel plays again.
- The "dusk" light and the `burn` motion.
- `boss-vector-twins.ts`, taken out of the raid's drawing for the Storm
  Twins' shape. `lightsStandingAt` in `fx-engine.ts`.
- `animation/shrunk-atlas.ts` (new): a Keeper drawn from an atlas is smooth
  when it is small. Only Lumiwick's comic rig uses it; Inkpurr's, Tidelotl's
  and Snoozaku's can take it the same way (`parts` in `lumiwick-rig.ts`).
- `comic-rig-game.ts`: chapter 5's fix for a frame stamped before the last
  one, word for word from `210edb4b9`; its test comes with chapter 5.
- `raid-camera.ts`: a Keeper's phase may hold its stage in view.
- The shared `story-blip.m4a` is chapter 2's version.

## Props placed by fixed numbers

Look at these again when the champions are redrawn for 2.0:

- the teapot at Cindrake's paw (`opening / soup-kitchen`);
- the string's coil by Pyranda's paws (`landing / up-again`, `warm-here-now`);
- the bowl on Ladle's shell (`square / first-bowl`, `festival / all-nine`), the
  roasted chestnut and the oldest lantern in a hand;
- the slack string at Cindrake's and Pyranda's paws (`landing / the-string`
  and `not-telling`, `festival / dont-let-them`), and the string in
  `ride-home`;
- Granny Maple in the chair (`wishes / granny-maple`).

## Left out, and why

- T1's apology on a hit, the twin line and the ember looks: the kit has no
  way to do them.
- Text sizes for Lumiwick's far or quiet lines: not in the kit.
- "Previously", page two: waits for chapter 5's comic. Page one, the shared
  page, is in.
- The residents' names stay in English in every language.
- After "Very brave." there is a happy page without words, not "Twelve".

## New art, in two directions

`art/directions.webp` shows both of each. The game has: the wax over the climb
B, the emptied kiosk A (shingles), the steaming bowl A (red glaze), the
roasted chestnut B (half peeled).

## The chapter's pages

- `comics/pages/<size>/<comic>.webp`: every page in English, a sheet a comic,
  taken from the game at 667×375, 844×390, 852×393 and 1440 wide.
- `comics/close-ups/<comic>.webp`: every figure with its bubble's tail, and
  every prop, at 4 px a CSS px.

## Fires behind heads (23 Dec, after 2427fb834)

On the Terrace alight the left flame rose out of Cindrake's hair. Every page with
a fire was looked at in six languages at 667x375 and in English at 852x393 and
1440x900: everyone now stands in a gap between the fires, and at the festival
Cindrake stands clear of the hearth. On "go be brave" the hearth is wholly behind
Cindrake's head. landing's and festival's sheets here are retaken.

## Four details (23 Dec, a8678b524)

`four-details/`: before and after at 3x, whole pages at 667x375 and 852x393.

1. Granny Maple sits against the chair's back on both festival pages: the same
   chair painted facing right, near and far parts. On "gently-now" you stood
   behind the backrest; you now stand where Maple looks.
2. Villagers' eyes are open at rest. A happy mood squashed the open eye to 12%
   of its height for as long as it lasted (`cast/pet-guest-rig.ts`, shared).
   `villagers-smile.patch` draws the smile as an arched line instead. Three
   smiles wait for it: it-is-now, and Puff's on the-last-one and you-just-did.
3. and 4. didnt-go-out and no: Pyranda sits side on, looking at Lumiwick. No cup
   floats by the foot, and the blush stays on the face, clear of the tail.

## Smiles and purple Echoes (23 Dec)

On the shared comic head (`f690c8d2f`) with the Echo wash at 60% (`5ed165461`). Pictures: `smiles-and-echoes/`, English, 667x375, from the game.

- `smiles-3x.webp`: Granny Maple (`it-is-now`) and Puff (`the-last-one`, `you-just-did`). Puff's in `the-last-one` was then taken out: they smiled under "I'm sorry", and were sad again on the next page (`puff-sorry-before-after-3x.webp`).
- `echo-pages-667.webp`: all six pages with an Echo, retaken on the complete shared head (`e3d8d5659`), where Lumoth's is violet like the others.
- `wall-pebble-before-after-3x.webp`: Lumoth's Echo stood on a painted pebble that read as a shoe; moved clear.
- `dense-before-after-2x.webp`: the lanterns and the stair's lines showed through the Echoes' faces. `walk-with-me`, `on-the-stair` and `got-the-dive` now use `echo: "dense"` (chapter 5's code; before on the left, after on the right).
- Comic specs at `71fb62058` (before the 60% wash and the two fixes): 210 passed, 9 failed, all `ch3.opening` (this branch's older copy). After: the reading check on `ch6.wall` and `ch6.fortySeven`, English and Spanish at 667 and 844, passed.
- Unit and integration at `71fb62058`: 9,357 passed, the same 11 failures as before, from chapters 2 to 5 and the trails.
- Not taken alone: chapter 3's new `ch3.opening` imports chapter 2's ending; chapter 2's Spanish map fix (`292dd8bfe`) sits on a newer map layout (`2f717b840`). Both come with those chapters.

## The shadows (23 Dec)

The shadows session's patch for chapter 6, on `770cd2cf7`. Pictures in `shadows/`, English at 667x375.

- `all-pages-0.webp` to `all-pages-5.webp`: all 93 pages with the new shadows.
- `chair-before-after-3x.webp`: Granny Maple's chair had a thin smudge under one rocker; its shade now touches under both and falls to the right. (`all-pages` shows it before.)
- `skull-before-after-3x.webp`: the skull in the canyon's sand peeped out behind Pyranda's tail; Pyranda stands a little further right.

## Last fixes (23 Dec)

Pictures in `last-fixes/`, 667x375.

- `soup-before-after-3x.webp`: the tail of "What for? Soup?" lay on Lumiwick's flame. On desktop three more terrace pages (where-it-hides, hide-in-the-sky, your-flame) still touch it: `aim` on claude/story-on-new-cast (54fd28baf) is the fix for all of them.
- `wax-tail-before-after-3x.webp`: your tail was cut by the panel's edge.
- `zip-runs-4x.webp`: Zip's shadow runs along with Zip.
- `go-on-ahead-vi-es-zh.webp`: Cindrake sends you on ahead alone.
- `vietnamese-opening-steps-terrace.webp`: no word split over two lines.

Tools: `tools/zz-lines.spec.ts.txt` (copy to tests/visual as zz-lines.spec.ts; OUT, RUNS=vi:667x375) writes every bubble's lines; `breaks.py` lists the breaks; `hold.py <lines.tsv> <c6-vi.ts> [--write]` holds the compounds in its list.
Red unit tests left, all waiting for chapters 2 to 5 and the trails: story-briefing-line, story-catalog, story-comic-cast (2: chapter 3's opening, Tidelotl), story-hum-lights, story-scenery, story-trail-paint (3), story-why, story-win.

## Approved, and what is left (23 Dec)

LEAD approved chapter 6 at `e54cf247e` on claude/story-chapter-6, with `shadows/` and `last-fixes/`.

- The three desktop tails that touch Lumiwick's flame (terrace where-it-hides, hide-in-the-sky, your-flame) stay as they are on that branch, LEAD's decision: the story turns on with the 2.0 cast, and claude/story-on-new-cast already has the fix (`aim`, 54fd28baf). Don't change the shared bubble code for them.
- The pull request comes after chapters 2 to 5, when LEAD calls it. Before it, on the final head: the full comic specs once, the unit suite with the 11 red tests above, the build, the raid specs and the reading check.

After the approval, one fix from claude/story-on-new-cast (14b2d9d91): on festival's forty-eight page the chestnut is in Pyranda's paws (`last-fixes/chestnut-before-after-3x.webp`). That commit's kite string (promise 4 and 5) is not taken: on today's body it would start at the forearm, above the paw. The 2.0 branch keeps its own.

Also after the approval, from claude/story-on-new-cast (f899194b6): on the grove's a-dragon page Puff's "pff" is lower, in front of the mouth (`last-fixes/pff-before-after-vi.webp`). It went under the second bubble in Vietnamese and under the first one's tail in Chinese.

## The map trail: merge it with the PR

The head for the PR is 81015c923, with `claude/story-ch6-previously` (353da9abd) merged once chapter 5 is on main. Chapter 6's trail (`claude/story-trail-c6`, 89f6db111) is approved by the LEAD and is **not merged yet**: it goes in with the PR, after chapters 2 to 5, so chapter 3's newer trail comes in once. Take that branch's newest head then.

Checked on 89f6db111 in its own checkout (23 Dec): types pass; story-trail and story-map visual specs, 77 passed; story unit tests, 653 passed and 8 failed. The 8 are the known ones waiting on other chapters; the 3 story-trail-paint reds turn green with it.

## Two word fixes when main comes in

PR #1633 (on main as 655efd6cf, 23 Dec) adds word tests that chapter 6 fails once it takes main in. Make both changes in the same step as that merge, for the PR:

1. `apps/client/src/i18n/areas/story/c6-es.ts`, `story.name.c6-t2`: "Lluvia de Brasas", with a capital B, as the raid's own attack is named (`raid.attack.ember-rain`; `tests/unit/i18n-one-name.test.ts`).
2. `tests/unit/spanish-latam.test.ts`, `NOUNS`: add "terquedad" (`story.ch1.askWhy.stubborn`) and "fríos" (`story.ch6.opening.waxedShut`), unless another chapter has already added them. The lines are right and stay as they are.

The story's newest words are on `claude/story-languages`: compare before the PR.

### Which trail branch: the lit one

The LEAD chose `claude/story-trail-c6-lit` (20ee6c7c0; 23 Dec). It contains 89f6db111, so merge only this one, when the PR is prepared. The braziers burn once Lumiwick is won, as in the landing comic: the three round the circle lit, the parapet's cold. Not run here; its session reports 88 of 88 visual tests, so run story-trail and story-map on the merged head.

After the merge, if a painter or the chapter's stages changed, repaint all the trails once (`inputs.json`) before the last commit. The trails session offers to do that merge and repaint if told the head.

## The second "Previously" page: on `claude/story-ch6-previously` (353da9abd)

Asked for on #320 (23 and 24 Dec). It shows chapter 5's night, page `didnt-see`: Prismell before the Atrium's door, telling you whom to ask. Tried and left: `up-there`, `your-face`, `looked-sad`.

**Where it is.** The page needs three things of chapter 5's: the comic `chapter-5-night.ts`, its backdrop `atrium-night`, and Prismell's figure. None is copied, so `claude/story-chapter-6` alone wouldn't compile with it. That branch (81015c923) has all that works without chapter 5: the `camera` option of `previously()` with its test, and shorter third lines in Korean and Japanese. `claude/story-ch6-previously` is that head plus the page, in `chapter-6-opening.ts` only.

**How it goes in:** once main has chapter 5, merge `claude/story-ch6-previously`. Chapter 7 also changes `previously.ts` (`id`, `written`, `without`): keep both; the settled file is `plan/previously.joined.ts`.

**Checked in the joined story** (a61980f3b with this branch merged in): six languages at 667, 852 and 1440, letters 2% narrower and wider: one line each, clear of the lamps, no reading problem. Chapter 6's comic specs: 93 passed, 4 failed, the opening's captions below, now fixed. Story unit tests: only `story-trail-paint`, red there without this page too.

Pictures in `previously/`: six languages at 667 and 1440, feet and shadows at 3x, the lamps before and after with letters 2% wider.

## Two captions of the opening on a bright sky (25 Dec), new head 81015c923

`story-captions.spec.ts` (chapter 7's, not on this branch) was red on `ch6.opening` in the joined story, with or without the page above. `road-in`: the Vietnamese line's last word lay on a lit cloud. `one-question`: the first words lay on the orange sky (3.9 to 4.5; 4.5 is needed). Both cameras now rest where the sky is dark. Passes in six languages at 667 and 1440, as do the opening's reading, figures and shadows. Before and after: `opening-sky/`.

The comic set on 81015c923 (25 Dec): 187 passed, none failed. Chapter 6's comics read whole and their figures, 69; the shared comic specs, 70; its briefing page in six languages, 48. The LEAD approved this head and the page.

## When main comes in: pages at Low graphics and with Reduce motion

From the LEAD (23 Dec): the shared fix bb99f677e on `claude/story-ch1-panels`. On Low graphics a figure that `leaves` was never drawn; `leaves.inStills` keeps it there until it goes. It comes with chapter 1, and so does `tests/unit/story-comic-calm.test.ts`, which lists what each comic leaves out. Run against chapter 6 as it is, that test names these:

- **Low, one figure:** `ch6.square/first-hearth`, Zip. Zip runs across the page and off, and no line speaks of them; `inStills` is only for a figure that stands at its spot. So: no `inStills`, one entry on the test's list.
- **Reduce motion, a line speaks of it: to fix.** `ch6.canyon/ember-rain`: "Lumiwick's dropping embers in the canyon again. Hot ones!", and with Reduce motion no ember is drawn. Look at it, and keep some of the embers (`always`).
- **Reduce motion, look before listing:** `ch6.canyon/two-echoes`, `ch6.wall/say-that` and `ch6.square/first-hearth` (`festival-ember`), `ch6.steps/proper-tussle` (`high-steps-bubble`, the last of the Echo Captain). No line there names the picture.

**Two commits, together** (#320, comment 8009444191): bb99f677e works only with b7843d3d5 (from chapter 5's branch: chapter 4's blink class renamed to `is-blinking-off`, one line in `panel-blink.ts` and one in `story-blink.css`). Without it a leaving figure is still not drawn at Low. On the day main comes in, check that both are there.

Then take pictures of these five pages at Low and with Reduce motion before the PR.

## "Where are you?": six pages (23 Dec), new head e3e391934

Asked for on #320 (8009855015): wide views where somebody speaks to the player and YOU had gone. Every page of chapter 6 was gone through. Before and after: `where-are-you/before-after-en-667.webp`; six languages at 667, 852 and 1440 beside it.

YOU are back, facing the speaker, on:

- **The old ring:** `held-the-string`; `only-fits-one` (with Pyranda, who was also gone from it); `not-it`.
- **The landing:** `its-shaking` ("Nobody hit it."); `not-telling`.
- **After the wishes:** `whose-it-is` ("I'm not telling.").

The shots are a little wider or higher where YOU's name needs the floor.

Left without YOU, and why:

- Said to somebody else: `wall/still-warm`, `square/first-bowl`, `oldRing/this-year`, `ring/nine-more`, `steps/so-we-ask` and `ask-first`, `terrace/make-you`, `landing/t-twelve` and `open-your-eyes`, `festival/youre-late` to `forty-eight`.
- `promise/dont-let-them` and `what-is-it`: a secret told to Pyranda alone, as the document has it.
- `terrace/i-can-do-nine`: Pyranda alone in the picture is the point ("All by m-myself?").
- Close on one figure: `canyon/very-brave` and `twelve`.
- The grove comics: YOU never stand there.

The check that a bubble names the right speaker (ff5c3757d's test) is in; no chapter 6 bubble uses `from`.

`story-comic-cast.test.ts`, "keeps each name under a fighter inside the panel", is one of the known reds (chapter 3's opening). It can hide a new miss of ours: read its list, not only its color. It named four of these pages on the first try; now only chapter 3's page is on it.

## Prizes: only once #1669 and #1670 are on main

From the LEAD (24 Dec; #320, comments 8034548666 and 8034767924). Checked that morning: both PRs still open. **Never add a line before its PR is on main** (or merged into the branch): the server refuses a prize whose row is missing, and `stickerPackOf` throws for a chapter without a pack. In `packages/shared/src/story/chapters/c6.ts`, with `SINCE` as it stands there:

| Where                 | What to add                                               | Needs |
| --------------------- | --------------------------------------------------------- | ----- |
| `KEEPER` (c6-t8)      | `titles: [{ id: KEEPER_TITLES.c6.title, since: SINCE }]`  | #1670 |
| The chest at 6 stars  | `items: [{ id: stickerPackOf("c6").item, since: SINCE }]` | #1669 |
| The chest at 12 stars | `items: [{ id: STORY_FRAMES.c6.id, since: SINCE }]`       | #1670 |

Imports: `stickerPackOf` from `../../stickers.js`, `STORY_FRAMES` from `../../journey.js`, `KEEPER_TITLES` from `../keeper-titles.js`. The chests keep their coins. Then change the comment at the top of `c6.ts` that says the prizes come later.

## What a merge of chapter 6 loses without a conflict

From account 2's joined trial of the whole story (`docs/story-all-trial.md` on `claude/story-all-trial`), which joined e3e391934. When main comes in:

- **`facingsOf`** (`comic-actors.ts`): chapter 6 wrote it anew and in another place, so git dropped main's copy with no conflict. Keep one copy, chapter 6's (each way once), beside `inOwnLook` and `hasMoreOn`, and keep in those two what the other chapters added (stars, light). The side branch `claude/story-ch6-before` has it right for chapters 5 and 6. Tests: `story-comic-champion.test.ts` and `story-comic-moves.test.ts`.
- **By hand there too:** `arena-scene.ts` (`keeperStage` beside `stageGems`), `cast/champion.ts` (chapter 6's `facingAssets` with chapter 5's glasses), `raid.ts` (the glass and the landing), `keeper-art-table.ts` (Lumiwick's rows came in a merge commit).
- **Lists** (sets, backdrops, cast, comics, cues, sound files, keepers, catalog, lines): keep both sides, chapters in number order; `STORY_CONTENT` 6.
- **A clean merge can leave a line twice** where a commit was cherry-picked, or delete another chapter's files: run the typecheck, read `git diff --name-status main...` for deletions, and look at docs and tests by eye.
- **For chapter 7, after us:** its trail calls the wish wall's `chair` without the `leans` chapter 6 gave it; there it is `chair(c, DUSK, 1)`.
- Repaint what `story-scenery.test.ts` and `story-trail-paint.test.ts` name after the merge, never before.

## How the pull request is built: from final files, never by picking commits

From the LEAD (24 Dec), after chapter 7 and chapter 5 found the trap; measured here on e3e391934 against main b6a42b5c9.

1. Start a clean branch from main, once chapters 2 to 5 are in. **Don't pick chapter 6's commits:** 24 of its merges were settled by hand, in 103 files, and picking commits drops those lines without a conflict.
2. Bring in the branch with chapter 5's script (`plan/own-only-merge.sh` on `claude/story-chapter-5-pictures`): it merges, then puts every path that isn't ours back as main has it. **Give it our list, `plan/own-files.txt` (323 paths), in place of the one it makes.** Its own list reads ordinary commits only (318 paths), so it would drop four files of ours that came in inside a merge, and Lumiwick would have no picture:
   - `story/keeper-art/keeper-art-table.ts` (keep main's rows too)
   - `story/keeper-art/painted/lumiwick-0.webp`, `lumiwick.json`, `lumiwick.inputs.json`
3. The other 30 files changed only inside merges are other sessions': 23 match a branch of theirs exactly, `scripts/sounds/measure-levels.spec.ts` is no longer in ours, and the six `c1-*.ts` word files hold no line that isn't on another branch. They stay as main has them.
4. Settle the shared files by hand (the section above), then add the two "Previously" commits, the trail and the prizes.
5. Before the push: `git diff --name-status origin/main` shows no `D`, and every `M` is on our list; run chapter 5's `silent-reverts.py` over the shared files and read each line it prints; compare our files with 353da9abd and explain each difference.

The list is of 46690a949; 81015c923 also changes docs/story-comics.md, previously.ts and its test: make it again. If the branch gets another commit, make it again.

**Update, later on 24 Dec:** chapter 5's tools are mended for the gap above and live in `plan/tools/` on `claude/story-chapter-5-pictures` (95552ef9d; its README says how to run them). `own-only-merge.sh` now takes extra paths to keep: give it `plan/own-files.txt`. Before the push, also run `lost-lines.py`, which lists every line only our branch has, and read what it prints.

**The trail has its own list:** `plan/own-files.txt` is the comic branch's. The trail (`claude/story-trail-c6-lit`, 20ee6c7c0) comes in with `plan/own-trail-files.txt`, the paths of its seven commits: 0e2fd5bb4, 4c499365b, 30dc34aa1, 51221e49b, 8956e2472, c0cf62002, 20ee6c7c0. Mind `trail/paint/corner-steps.ts`: 51221e49b's title doesn't name chapter 6, but our Terrace imports it, and chapter 7's road uses the same file, so it goes in with us. Chapter 7's `courses.ts`, `laid-ground.ts` and `zones.ts` (in `paint/`) are its own: our `zones.ts` is the one in `paint/peaks/`.

## After the whole-story trial (24 Dec), new head 540cf2b25

The LEAD's list from account 2's trial (`docs/story-all-trial-faults.md` on `claude/story-all-trial`). Pictures in `trial-faults/`: before and after, six languages at 667x375 and 852x393, the ember at 4x.

| Fault                                               | What changed                                                                                                                                                                                 |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Second "Previously" page                            | Waits for chapter 5 on main (711c3eedc, then 2e0ef63fc; both still apply on 540cf2b25)                                                                                                       |
| `waxed-shut`, Ladle's tail                          | The bubble came while the camera still moved, its tail on a candle. The camera is there sooner (1.8 s) and Ladle speaks at 1.2 s; the rest of the page comes 0.6 s later, the page lasts 7 s |
| Spanish                                             | `story.name.c6-t2` is "Lluvia de Brasas", the skill's name; "apagados" for "fríos" in `waxedShut`                                                                                            |
| Embers, Reduce motion                               | Two land and lie glowing on `ember-rain` and `two-echoes`, in every setting: `festival-ember-landed`, a new picture of the same coal on the sand                                             |
| `nice-dodging`, `say-that`, `past-us`, `that-laugh` | Found with the trial's newer check: a bubble hung over YOU in Korean or Japanese at 667. YOU stand further left and look at Lumiwick; Pyranda's first bubble moved                           |

**The calm list.** `tests/unit/story-comic-calm.test.ts` is only on the trial's branch, so chapter 6's entries are in `plan/calm-list-chapter-6.patch` (made on 2271a2788), with a test that the two landed embers stay. What it lists, each looked at in normal, Reduce motion and Low:

- `festival-ember`, falling: five on `ember-rain`, two on `two-echoes` (the landed ones stay), two on the wall's `say-that` and one on `first-hearth`, where no line speaks of an ember.
- `high-steps-bubble` on `proper-tussle`: the last of the Echo Captain, gone before a word.
- Low graphics: Zip on `first-hearth` runs across and off; no line speaks of Zip.

**Checked:** the reading check on the mended pages in six languages at 667, 852 and 1440, clean; typecheck; story and comic unit tests, the same 11 reds as before, all from chapters not on the branch; rig and shadow specs of the four comics, 12 passed. In the trial's tree the comic, Spanish and scenery tests went from 9 reds to 6: those six were red without us, and the pages they name are chapter 5's and 7's.

**Not run:** the full comic specs. They run once on the PR's final head.

**Approved by the LEAD (24 Dec, 9:54 AM PT):** 540cf2b25, the new ember included. The LEAD passes the calm-list patch to account 2. Don't merge main in before #1656 (chapter 1) is on it; the "Previously" page waits for chapter 5.

## Two sounds off the faces (24 Dec), new head 46690a949

From account 2's whole read (#320, comment 8045429845). `that-laugh`, "hah-hah-hah": x 74 to 64 and bottom 84 to 83. The 67 they proposed cleared the eyes but still grazed an arm at 667 by 1 px; 852x393, whose panel is shorter, needs 64. Measured every 50 ms of its life in six languages at 667, 844, 852 and 1440: it touches no figure or bubble (the nearest is 6 px, at 852).

The same measurement over chapter 6's other sounds (English and Vietnamese) found one more: `soup-kitchen`, Puff's "pff" came up against Ladle's face on phones, so x 44 to 41, over Puff's own head; looked at in English, Vietnamese and Japanese. "fwmp" (the landing) and the grove's "pff" are clear to the eye: only their slanted boxes meet a corner. Pictures: `trial-faults/sounds-off-faces.webp`, `that-laugh-six-languages.webp`.

## Main merged in (25 Dec), new head 5cbcbe990

Main 2a6f4bebb (chapter 1's comics, #1656) is in `claude/story-chapter-6` as a
true merge. The branch keeps chapters 2 and 3 as it had them: taking their
files out here would delete them again when they reach main.

**The pull request's tree, rehearsed** (main 2a6f4bebb + `plan/own-files.txt`,
in a checkout that was not pushed): nothing to settle, nothing deleted. What it
needs from others, from its typecheck:

| Needs                                                                                                  | From                                                                                                   |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| cues `blip`, `cheer`, `slide`, `trickle`; `story/nobody-leaves.ts`                                     | chapter 2                                                                                              |
| cues `copyGiggle`, `puff`, `gasp`; `cues/recipe-parts.ts`; `battle/plate-sides.ts`; `story/lantern.ts` | chapter 3                                                                                              |
| cues `flutter`, `sizzle`                                                                               | chapter 5                                                                                              |
| **cues `thunder`, `grumble`** (four uses in `chapter-6-promise.ts`, with Fizz and Crackle's storm)     | **chapter 7's sounds, 7741f9859: one commit that stands alone. It has to be on main before chapter 6** |

`cast/inkpurr.ts` and `cast/tidelotl.ts` are off our list: they are chapters 3
and 2's, and b118cb061 only touched their shadows. Files that name every
chapter (`comics.ts`, `sets.ts`, the word lists, `cues/index.ts`...) also carry
chapters 2 to 7's rows on this branch: at the turn, keep the rows main has and
add ours only.

`lost-lines.py` prints one line, chapter 3's (`story-keeper-page.ts`);
`silent-reverts.py` prints only lines chapter 6 replaces, and
`story.goal.feat.gloomshade`, whose newer words are chapter 3's.

**Checked on 5cbcbe990 (25 Dec):** comics 214 pass, 0 fail (141 of chapter 6's
own with the letters check at 2% narrower and wider, 73 shared); integration,
typecheck and build pass. The five pages of the calm list were looked at on Low
graphics and with Reduce motion (`calm/`): the two landed embers are there on
both canyon pages, and nothing a line speaks of is missing.
`claude/story-ch6-previously` is merged up: 51a9c2e5d.

The Keeper, map, results, why-you-fight, so-far, encore, lights-on and
place-to-land specs on the same head: 444 pass, 0 fail. The LEAD agrees
(25 Dec): chapter 7's sounds go in as their own pull request before chapter 6;
the LEAD says when they are on main.

## Pyranda down from its cheer (25 Dec), new head 93413800e

`ch6.canyon`, very-brave: the cheer's hops last two seconds and the page held
2.2 s with Pyranda still in the air. The cheer starts at 0.3 s and the page is
2.5 s. `story-comic-feet-down.spec.ts` (58e1acac0, comes with chapter 2) was
red on that page before and passes on all of chapter 6. The branch
`claude/story-ch6-previously` is merged up: a16faeb0a.

## The caption kit (25 Dec), new head 1d7024413

`claude/story-caption-kit` (dfaac6bf4, #1720, with main ab0a0ba66) is merged in.
No page of chapter 6 had to move. The kit's one caption rule takes the place of
the list of dark places, our "dusk" included. Pictures: `captions/`.

- `story-captions.spec.ts`: chapter 6 passes, six languages at three sizes.
  Twelve reds are chapter 3's old `ch3.opening` on this branch (the moon in the
  caption's band, on both phones); its own branch mends it.
- Chapter 6's comics and briefings: 141 pass. Bubbles, figures, results: pass.
- Unit: 10,387 pass, 17 fail: the 13 above and four that came with main.
  `story-map-return`, c6, three times: chapter 6 opens after c5, which isn't in
  the catalog here. `story-trail-paint`, "show the stops each trail has now":
  the trails of chapters 2, 3 and 6.
- `claude/story-ch6-previously` is merged up: 2712db499. Run the caption spec
  on it once chapter 5 is in.
- #1670 (frames, Keeper titles) is on main; #1669 (stickers) is not yet.

## Two things for the day the pull request is cut (LEAD, 27 Dec)

- **The trail's turn.** Chapter 5 mended how a trail turns (1e8ab9d5c on
  `claude/story-chapter-5-pr`: `trail-turning.ts`, `story-trail.css`): the old
  sky lay beside the new one, not over it. Ours turns at `c6-t8` too, but only
  the braziers light: `lands.ts` gives c6 no sky from before. So it should look
  the same, and the mend comes with chapter 5 on main. Take chapter 5's
  version of those two files, and look at our turn once with
  `story-trail-turn.spec.ts`.
- **Tails over a friend.** Don't move a bubble by hand because its tail crosses
  a friend. Account 2 mends that in the kit (`claude/story-first-tails`), which
  goes in after chapter 4 and before chapter 5.

## Main paints comics ahead (#1953; LEAD, 27 Dec)

Main now paints only the views a page shows of each villager (67b726c6d), so
one in glasses, seen from the side, lost them until chapter 5's c8e900788 (on
#1969), which is in the shared code and comes with chapter 5. **No villager of
chapter 6 wears glasses** (no `glasses` anywhere in the story's code on
1d7024413), so nothing to add here. After joining main, do run
`story-comic-rig-game.spec.ts -g ch6` and look at the villagers that turn,
carry something or shut their eyes: they are the ones a missing view would show.

## Lumiwick's face and flame: with #1951 (LEAD, 27 Dec)

Once #1951 (`claude/story-first-tails`) is on main, apply
`plan/lumiwick-face-and-flame.patch` to `cast/lumiwick.ts` as we join it
(account 2's diff: #320, comment 8130073685). Without it,
`tests/unit/comic-bubbles.test.ts` fails and tails go to a wrong spot when
Lumiwick is seen from the side. **Not before:** `crown` is new in #1951, so it
doesn't compile here. Then look at both marks on a page where Lumiwick faces
front and one where it is seen from the side.

The finale's pull request moves where the Echoes of `c6-s1` start (comment
8130060998): a Normal bot wins 34% before, 33% after. Nothing for us to do.

## Lumiwick's sticker, c6-hah (stickers session, 27 Dec)

On main since #1666, painted the same with our `boss-*.ts` files of 1d7024413:
nothing to repaint. If Lumiwick's drawing or pose changes after that head, no
test on main says so: with main in the branch, run
`npx playwright test --config scripts/sticker-paint/playwright.config.ts`, look
at c6-hah, and commit `story/stickers/painted/` if it changed.

## On main (28 Dec): `claude/story-chapter-6-pr`, head 7c17c864c0

In it: chapter 6's files, the two "Previously" pages, the trail that lights
(20ee6c7c0's), the prizes, and chapter 7's 25 sounds as its own commit
(7095c1d5d). #1951's face marks and flame are in. Nothing of the table "Must be
green" is red any more.

| Checked                                                   | Result                                     |
| --------------------------------------------------------- | ------------------------------------------ |
| Typecheck, build, lint                                    | clean                                      |
| Unit and integration                                      | 12,576 pass, 1 skipped                     |
| Chapter 6's comics read whole, 6 languages, 8 runs        | 48 pass at the game's own letter widths    |
| Its rigs, captions, figures, feet, shadows, briefing      | 112 pass                                   |
| Map, trail, turn, Keeper's phase, results, Encore, book   | 299 pass, 1 failed once (below)            |
| `story-why`, chapter 6's stages                           | 24 pass                                    |
| Raids (Lumiwick, Ascendant, callouts, guide, HUD)         | 67 pass                                    |
| `match-nothing-loads`, `battle-style-budget`, one worker  | 14 pass                                    |

The comics, the Encores, the phase and the raids ran on 6426b247d; the merge
after it brought only CLAUDE.md and chapter 4's mortar rocks.

One Japanese page (`wishesSafe / all-safe`, 667x375) fails only when letters
are made 4% narrower than they are (`COMIC_WIDTHS=0.96`), which CI doesn't do.

**The one that failed once:** `story-trail-comic`, "a stop the player picked
first is not covered by the comic". Not chapter 6's: the map's code is main's.
A stop picked while the comic was still loading was covered by it. Mended with
a test on its own branch from main, `claude/story-comic-over-pick`
(66d4da98a, FAST lane), not in this one.

**Encores** (human-like bot, 72 games each; goal 55 to 70% won): c6-t1 61%,
c6-t2 64%, c6-s1 63%, c6-t4 60%, c6-s2 63%, c6-t5 65%, c6-t7 67%, c6-t8 61%.
The bot never earns c6-s1's third star, "win without your ultimate": it always
uses it.

Pictures, from the game: `on-main/` (the trail before and after, the landing
in Vietnamese at 667x375, the last two comics at 852x393, six crops at 3x).
