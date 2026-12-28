# Every picture that shows Tidelotl

28 December 2026. It is the crab king in a sandcastle now, no longer an
axolotl: any picture with a teal body and pink gills is old. Each file was
found by its name (`tidewyrm`, `tidelotl`) or listed in
[pictures-2-0.md](../pictures-2-0.md). Tidefin, the champion, stays an axolotl.

## Done

- **Avatars 020, 046, 072:** smug at three-quarters, furious with its claws up,
  and pleased. `scripts/avatar-art/cut_tidelotl.sh`, then
  `scripts/avatar-art/paint.py` (its rows 20, 46 and 72).
- **Website raid stage,** `apps/site/img/raids/tidewyrm-fight-*`: a new take of
  the scene `boss-tidewyrm`, the raiders all before it so it shows its face
  (`make-scenes.py`).
- **Its words** in the raid and on the website, in six languages. It has no
  tail: as a strand ends, it sweeps its big claw.

## Still to redo

- **Raid splash** (4 cuts) and the **website's boss card** cut from it: with the
  seven new boss posters.
- **The comics:** chapter 1's teaser card (`tidelotl-shape`) and every panel
  with the boss draw the axolotl. The marks below are for them.
- **The carved axolotl idol** in the lagoon's art (`world-art/lagoon-parts.ts`) and in
  the comics' shallows (`shallows-idol.ts`): Tidelotl's idol, still the old
  body.
- **Posters** (`scripts/posters`) and **Instagram**: each with its next round
  for 2.0.

## Stays as it is

- **Its stickers, and the Tidal aura with two baby axolotls:** players own
  them, so they keep their drawing and their words. The axolotl's drawing code
  (`boss-redesign/tidelotl/`) stays for them and for the comics.

## Follow by themselves

The raid, the Spire, the briefing pictures, the stand-in outline and the end
pictures (`boss-redesign/painted/`), all painted with the rig.

## Doesn't show it

The README (its raid is Lumiwick).

## Its marks, for the comics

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
