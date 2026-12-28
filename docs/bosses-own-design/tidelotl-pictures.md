# Every picture that shows Tidelotl

28 December 2026. It is the crab king in a sandcastle now, no longer an
axolotl: any picture with a teal body and pink gills is old. Each file was
found by its name (`tidewyrm`, `tidelotl`) or listed in
[pictures-2-0.md](../pictures-2-0.md). Tidefin, the champion, stays an axolotl.

## Done

- **Chapter 1's teaser card,** picture `tidelotl-shape`: the crab king's shape.
- **Avatars 020, 046, 072:** smug at three-quarters, furious with its claws up,
  and pleased. `scripts/avatar-art/cut_tidelotl.sh`, then
  `scripts/avatar-art/paint.py` (its rows 20, 46 and 72).
- **Website raid stage,** `apps/site/img/raids/tidewyrm-fight-*`: a new take of
  the scene `boss-tidewyrm`, the raiders all before it so it shows its face
  (`make-scenes.py`).
- **Its words** in the raid and on the website, in six languages. It has no
  tail: as a strand ends, it sweeps its big claw.

- **The raid lagoon's carved idol:** the crab king in weathered stone
  (`world-art/crab-idol.ts`).
- **Chapter 2's comic**, its pages with the king: see below.
- **Stickers `c2-royal`** (laughing, claws up, a star) **and `c2-stay`** (sad, claws
  hanging, its castle dry, two tears).

## Still to redo

- **Raid splash** (4 pictures) and the **website's boss card** from it: a new
  poster, done ([raid-boss-splash.md](../raid-boss-splash.md)).

## Stays as it is

- **The Tidal aura with two baby axolotls:** players own it, so it keeps its
  drawing and its words.
- **The axolotl's folder, `boss-redesign/tidelotl/`:** the crab king is built on
  parts of it (the skeleton, water, drops, tempers and waterline). Its own body
  (`design-a.ts`) is drawn only by the design pages (`scripts/boss-redesign/`)
  and its tests; no picture in the game uses it.

## Follow by themselves

The raid, the Spire, the briefing pictures, the stand-in outline and the end
pictures (`boss-redesign/painted/`), all painted with the rig.

## Doesn't show it

The README (its raid is Lumiwick).

## Chapter 2's comic

Looked at page by page on 28 December, in English at 667 × 375. The crab king is
on these pages, all in `story/comic/chapters/`:

| File                     | Pages with it                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `chapter-2-practice.ts`  | `far-below`, `deeper`                                                                                    |
| `chapter-2-idol.ts`      | `halt`, `familiar`, `not-related`, `my-waves`                                                            |
| `chapter-2-tide-back.ts` | `everybody-leaves`, `send-them-away`, `nobody-left`, `sorry`, `what-is-it`, `not-the-sea`, `one-more-go` |
| `chapter-2-night.ts`     | `on-time`, `who-stays`, `come-back`, `coming`                                                            |

Mended for the new body ([before and after](tidelotl-chapter-2.webp), with the
stickers; "before" in English at 667x375):

- **`not-the-sea`** (the close-up) shows its whole face. Both sit on the island's
  row now, as on the pages round it: at 8 their shadow was cut at its edge.
  It sits right of the middle, so its bubbles leave its flag and the stone
  idol's face behind it clear.
- **`come-back`:** the bubble is beside it, not over it: its tail ran down over
  the flag. The boat and the king moved 2 apart for that.
- **`one-more-go`, `who-stays`, `come-back`, `coming`:** it faces us, a little
  bigger, in water wide enough for its legs and under its mouth.
- **Bubble tails** end at its face: `FRONT` and `SIDE` in `story/comic/cast/tidelotl.ts`.
- **The jokes** about it and Tidefin looking alike are king jokes now, in six
  languages (`story.ch2.opening.related`, `notRelated`, `mightBe`,
  `story.ch2.idol.familiar`).

The stone idol behind the quay, on its steps, on the trail and in the story
window is this carving too (`story/comic/scenery/paint/shallows-idol.ts`), in
the Shallows' stone, with no sand and nothing grown on it. Its poses in `tidelotl-rig.ts` (sitting,
arms up, sliding) were written for paws and a tail; the king takes from them only
its face, its height and its tilt.

## Its marks, for the comics

A comic draws it at 0.62 of these, times the figure's own scale.

In the battle's pixels at scale 1, held still at rest, its castle whole. `x` is
from its middle, screen right positive; "up" is above the point on the floor
under it. Side is facing screen right: facing left mirrors all of it, so the
spade and the big claw change sides.

| View           | Eyes                | Mouth       | Pearl        | Flag         | Spade              | All of it                |
| -------------- | ------------------- | ----------- | ------------ | ------------ | ------------------ | ------------------------ |
| Front          | x −26 and 26, up 60 | x 0, up 15  | x 0, up 102  | x 18, up 183 | x 99, up 28 – 139  | x −150 to 124, up to 198 |
| Three-quarters | x 20 and 56, up 63  | x 45, up 21 | x 19, up 104 | x 7, up 182  | x 80, up 45 – 154  | x −132 to 110, up to 197 |
| Side           | x 54, up 71 (one)   | x 58, up 27 | x 26, up 108 | x 3, up 179  | x 15, up 56 – 158  | x −69 to 81, up to 194   |
| Behind         | none                | none        | none         | x 18, up 175 | x −99, up 38 – 136 | x −124 to 151, up to 191 |

- An eye is 43 wide in front, 38 at three-quarters and 33 from the side, and 42
  tall; its brows add about 5 above it.
- The body is 122 wide in front and stands 69 tall: less than half of its height
  is face, the rest is castle. A bubble's tail aims at the mouth from the side,
  never down through the castle.
- Furious from the front, both claws are up to 145, the castle has lost its
  towers, and all of it reaches only 156; the spade is stuck in the sand behind
  it. Eyes, mouth and pearl stay where they were.
- The moat is left out: it reaches x −150 to 150 round its feet.

The eyes are worked out from the rig, the rest from the cells of its page
(`boss-redesign/painted/tidelotl-castle-raid.json`).

## The carved idol

In the lagoon, [before and after](tidelotl-idol.webp).

`crabIdol(c, r, x, y, s, carving?)` in `apps/client/src/world-art/crab-idol.ts`
draws all of it on any 2D canvas: `(x, y)` is its middle on the sand, `s` about
half its body's width (64 in the lagoon), `r` places the barnacles and moss.
`carving` changes it for a picture of another place: its stone, its sand (or
none), what grows on it, no gap between claws and shell, its line. Left out, it
is the lagoon's. Marks from `(x, y)`, in shares
of `s`, screen right and up positive:

| Mark                      | x              | up            |
| ------------------------- | -------------- | ------------- |
| Eyes                      | −0.33 and 0.33 | 0.41          |
| Mouth                     | 0.02           | 0.10          |
| Pearl                     | 0              | 0.87          |
| Keep, its battlements     | −0.29 to 0.29  | 1.46          |
| Side towers, left, right  | −0.58 and 0.58 | 1.13 and 0.99 |
| Claws, their tips         | −1.20 to 1.20  | 1.07 and 0.96 |
| Sand banked over its feet | −1.22 to 1.28  | 0.12 to −0.28 |
