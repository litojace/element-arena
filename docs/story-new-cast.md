# The story's comics on the 2.0 cast

2.0 brings 18 redrawn champions (`claude/champions-2-0`) and 7 redrawn raid
bosses (`claude/bosses-2-0`). The comics draw the game's rigs live, so most
panels change by themselves. This page lists, chapter by chapter, what does
not come right on its own, and what was changed for it. The trial branch is
`claude/story-on-new-cast`: each chapter's newest head with both designs.

"Both" in the last column: the fix is right for the old body too, so the
chapter's own branch can take it now. "2.0": it waits here for 2.0.

## How the pages are looked at

`scripts/story-cast/pages.spec.ts` takes every page at its true end (its last
turn, step and bubble over) on either cast; its header says how to run it.
`sheets.py` lays the two casts side by side and every pair of feet at 3x;
`gaps.py` prints who stands closer to whom than today, and who is past an edge.

A page asked for too early shows faults that are not there (a Keeper that has
not turned yet, a tail to where somebody will be): wait for `motionEnds`.

## Chapter 5: Prism Promenade

Heads: chapter 5 `3c7520838` (its pages looked at on `a39801d65`), champions `751605dde`, bosses `b1452621f`.

| Page                                      | What was wrong on the new body                                                                    | The change                                                                                                  | For  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---- |
| atrium-06, 07; gray 01 to 08; dusk-02, 04 | Prismell's feelers stand closer together over its face: its bubbles' tails ended on the near one  | a face can say where a tail comes down (`FacePlace.aim`, `cast/guest.ts`); Prismell's is behind its feelers | 2.0  |
| atrium-04, 05                             | the shape of light was the old snail's outline, drawn by hand: another animal came out of it      | `light-shape` is made from the boss's own drawing, whichever design is on, at the size it then stands at    | 2.0  |
| atrium-04, 05, 06                         | the yuzu on the floor was a plain fruit; the one on Sunbara's head is a sun                       | `toasted-yuzu` has the same ten rays, none under it, and keeps its burned stripe                            | 2.0  |
| atrium-02                                 | Halcyra's tail over Sunbara's nose (1.8 px at 667x375)                                            | the row is spread by 0.5 to 1.5 of the width                                                                | Both |
| shade-03, 05, 06; dusk-05                 | the cloth under Halcyra's wing was all but hidden: the new wing covers more of its chest          | `CLOTH_IN_WING` hangs farther out and lower                                                                 | 2.0  |
| window-01, 03                             | the lens was half under its chin: the new head sits lower                                         | `IN_WING` holds it lower and farther out                                                                    | 2.0  |
| window-02                                 | the kingfisher in the glass "is me", with the old thin crest                                      | the glass crest is three broad vanes, each with a rib and two pale spots                                    | 2.0  |
| opening-09                                | your tail's tip cut by the right edge                                                             | you stand 2.5 farther in                                                                                    | Both |
| shade-02                                  | a sliver of Sunbara left at the edge once the camera is close (today too)                         | it stands past the edge                                                                                     | Both |
| shade-06                                  | your tail against Lumoth (2 px)                                                                   | one step apart                                                                                              | Both |
| opening-13                                | Lumoth's still stood 9% of the panel lower than the live figure: it would drop as the page turned | it hovers at one height, still and live                                                                     | Both |
| night-11 (and chapter 4's last)           | the "next chapter" cards showed the old Lumiwick and the old Prismell                             | both are drawn from the active design (`boss-redesign/kit/still.ts`) and painted again                      | 2.0  |

Looked at and right as it is: feet on their line and shadows as wide as the
body on every page; Sunbara afloat and its singed yuzu; Lumoth on the pillar;
Halcyra on the bench, its monocle, the photo and the cloth at its beak; the
cloth over Prismell's shell; the sunglasses on all; the group photo. Nothing in
this chapter's words describes an old body.

The pictures are painted with the 2.0 designs on
(`VISUAL_CAST=polished npx playwright test --config scripts/story-paint/playwright.config.ts`):
painted without, the light and the two cards go back to today's bosses. The
paintings' hash does not see that switch, so look at them after painting.
