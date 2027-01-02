# The bosses' turned faces, measured

Blender's measure of each boss's approved front face once its head has turned
(left), and the face as it is drawn (right) with the measure's outlines over it
in cyan. How they are made: `scripts/boss-redesign/face-blender/README.md`.

## How a turned face is placed

The place is the model's, whole: a feature's middle, its width, its height and
its lean are the front drawing carried round the boss's own solid and seen by
the view's camera (`apps/client/src/boss-redesign/sculpt/laid.ts`). Both eyes
take the same lean, so their sockets stay on one line. No place is scaled,
halved or evened out by eye.

| Boss     | Set by eye before                                               | Now                                                 |
| -------- | --------------------------------------------------------------- | --------------------------------------------------- |
| Snoozaku | Front heights kept as he turned                                 | The camera looks down on him: the far eye is higher |
| Inkpurr  | Front heights; eyes leaned by hand                              | His skin carries them; slid 14° and 36°             |
| Twins    | Far eye clipped mid-cloth; mouth set aside                      | The cloth carries them; Crackle slid 9° at the side |
| Cragmuff | Far eye ×.88 and 1.6 in, cheek ×.55, brows ×.56, side mouth 8.5 | His skull carries each                              |
| Prismell | Eyes at 31/27° and 57/50°, mouth at 38°, lenses ×.42 to 1       | All of it slid 24° from the side                    |
| Lumiwick | Eye no narrower than .64, pushed 36° to us, brow follows .7     | All of it slid 16° from the side                    |
| Crabalot | Eyes at 30/38° and 44°, 12 over; mouth ×.8                      | Eyes and mouth slid alike, 12° and 56°              |

## What is still ours, and why

- **A slide.** A mouth in the middle of a round head is edge-on from the side.
  There the whole face, eyes, mouth and glasses alike, goes back toward us by
  one number for each view. The model is slid by the same number.
- **One eye** where less than about a fifth of the far one would show.
- **The eyes' own shape:** clean and round, not each bump of the skin under them.
- **Level heads.** Lumiwick's balloon and Crabalot's eye balls are drawn level,
  as approved, so their two eyes are level as well.
- **Crabalot's bucket:** its dizzy eyes are marks on the bucket, ×.8 turned.
- **Snoozaku's shut lids.** The two pointed corners by his nose sit at one
  height (owner, 2 Jan), though the far eye as a whole lies higher
  (`shutEyesIn` in `snoozaku-moon/features.ts`). Half turned, each lid leans and
  bends about its own middle and neither eye moves. From the side the lids are
  too narrow for that, it would hook them: there they keep the open eyes' lean,
  on a flatter arc, and each moves 6 toward the other, inside its open eye.
  Sheet: `for-the-owner/Snoozaku-shut-eyes.webp`.
