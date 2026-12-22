# Chapter 6: notes for its PR

For whoever opens or reviews the PR of `claude/story-chapter-6`. Written on
22 Dec 2026, at `806aa7d2f`. This branch is data only and is never merged.

## Must be green before the PR

All of these pass on main (`dcfd2a961`), except story-comic-cast, which main
doesn't have.

| Test                                                                                      | What fails                                                                                        | What it waits for                                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `story-catalog`, "holds to every rule"                                                    | `c6` is the fourth chapter in the catalog, with order 6, and doesn't open after the one before it | the rows of chapters 4 and 5                                            |
| `story-trail-paint`, "puts every stop of every chapter in a scene of its own place"       | the stops of `c2` (the test ends at the first one, `ch2.opening`), and `c6`'s after them          | a `TRAIL_SCENES` row for every stop and comic, from the trail's session |
| `story-trail-paint`, "ships a far layer and a ground for every chapter, and nothing else" | `trail-c2-*`, `trail-c3-*` and `trail-c6-*` (`-far`, `-ground`) aren't there                      | the trails' pictures, from the trail's session                          |
| `story-scenery`, "shows every picture that is painted"                                    | 32 pictures no comic shows: 20 `shallows-*`, 12 `gardens-*`; none is chapter 6's                  | the newest comics of chapters 2 and 3                                   |
| `story-comic-cast`, "has no guest that no panel draws"                                    | `tidelotl`                                                                                        | chapter 2's comics                                                      |

Also red here, visual: `story-comic-rig-game`, "every figure of ch3.opening
fits its cell" (`inkpurrCopy`). Chapter 3's branch has fixed it (`roomOf`) and
passes at `62953602a`; it goes green when that branch is merged in.

`correction-sim` and `i18n` failed once in a full run on a busy machine and
pass alone.

`story-hum-lights`, "burn in their Keepers' elements, in the order of the
story", waits for the rows of chapters 4 and 5 as well.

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
