# Clothes for champions with a tail

How a garment is cut where a tail grows, seen from behind. Written for the six
samples of 28 Dec 2026, which the owner approved that night ("Duyệt mẫu lưng áo
nha"); every costume of the eight champions follows them.

## What was wrong with the ring

The first round put an opening with a trim band round the root of the tail. It
is hardware with no job: nothing is held, closed or weighted by it. It cuts the
back in two, takes the eye away from the garment's own shape, and makes the tail
look like a separate thing threaded through a hole.

## How real clothes solve it

- **A horse's rug** has the same problem and the calmest answer: a flap runs on
  over the root of the tail to keep rain and wind out, and the tail comes out
  from under it. A cord under the tail keeps the flap from blowing up
  ([LeMieux](https://www.lemieux.com/horsewear/horse-rugs/kudos-shower-pro-sweet-itch-rug-stone),
  [Horse & Hound](https://www.horseandhound.co.uk/features/how-to-fit-a-horse-rug-39322)).
- **A riding coat** opens in a vent up the middle of the back, so that it falls
  to both sides of the saddle
  ([Gentleman's Gazette](https://www.gentlemansgazette.com/the-hacking-jacket-guide/)).
  One edge laps over the other, so a closed vent shows only cloth.
- **An áo ngũ thân** was often joined down the middle of the back, because cloth
  came off the loom narrow
  ([Tatler Asia](https://www.tatlerasia.com/style/fashion/legacy-50-vietnam-ao-dai-over-time-vn)).
  That seam is the gown's main line from behind; its panels hang whole.
- **Armor** covers the seat with plates hung from the waist: a culet in Europe
  ([Wikipedia](<https://en.wikipedia.org/wiki/Culet_(armour)>)), laced skirt
  plates (kusazuri) in Japan. We found no source for the back of Thánh Gióng's
  armor: the plate here is our own design.

## Rules

1. **Decent first** (the owner, 28 Dec). Nothing may look like bare skin or
   underwear. In doubt, the cloth runs straight across the tail's root and only
   the tail below it is seen.
2. **The hem stays one line.** It rises softly where it rides over the tail and
   throws a shadow on it. No notch, no ring.
   Its lowest line is level or a wide soft curve over both legs, never a point
   in the middle over bare fur or a close suit: that reads as underwear (the
   LEAD, 29 Dec). `level` in `overTail` hangs it so, low enough that no fur of
   the seat shows under it; a flap there is cut straight, not to a point.
3. **No slit at the seat.** A lined vent was tried on both raincoats and dropped:
   busier at real size, and nearer to rule 1 than it should be. Slits stay where
   the real garment has them away from the tail, as at the hips.
4. **One or two honest folds** where the tail lifts the cloth, not more.
5. **One thing worth seeing** on each back, from the costume's own kit.

## The six samples

| Costume           | In real life                                                                  | What was chosen                                                                                                                                                               | Seen first              |
| ----------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| Voltkit Rainy Day | A short slicker in stiff rubbered cloth; the thick blue hem weighs it         | Straight across. A half belt with two buttons gathers the fullness into a box pleat, which gives a tail room without a slit. The back hem hangs a little lower than the front | The belt                |
| Pyranda Rainy Day | A duffle coat, thick wool or rubber, closed with toggles                      | Straight across, a box pleat held by one yellow toggle under the hood. The back hem hangs a little lower than the front                                                       | The toggle              |
| Auralynx Hồn Việt | A võ phục jacket: sturdy cotton, belted, hem turned and sewn twice, hip slits | Straight across. The slits stay at the hips, where the real jacket has them; the rows of stitches follow the hem                                                              | The yellow belt         |
| Coilemur Hồn Việt | An áo ngũ thân cut short, in soft silk, a sash at the waist                   | Straight across. The middle seam and the woven medallions stay whole; the soft hem rises the most                                                                             | The seam and the sash   |
| Cindrake Hồn Việt | A coat of iron scales with hanging plates                                     | A broad plate on two red laces covers the root; a bronze drum's star in its middle                                                                                            | The star                |
| Voltkit Goldmend  | A robe with a fall of silk bound in gold                                      | The silk hangs from the belt over the root, a gold drop at its point to weigh it straight                                                                                     | The silk with its cloud |

Every other costume: [tails-table.md](tails-table.md).

## How it is drawn

A costume says how it takes the tail in its `overTail`
(`apps/client/src/skins/tailored/over-tail/`); it holds from behind only.

- **Hem** (`index.ts`): `hem` is where the garment's own hem hangs, at the sides
  and in the middle, `longer` how much the back is let down. The cloth itself is
  bent to it (`warp.ts`), so prints, trims and seams follow. The garment stays
  whole on the body's layer; the tail's layer leaves out what the cloth covers
  and carries the edge that rides on it. When the tail swings there is always
  whole cloth behind that edge.
  A cape wider than the body says with `out` where the tail comes out from under
  it. The tail turns about the place where the riding edge starts (`backTail` in a
  champion's joints), or the edge slides along the hem it belongs to.
- **Flap** (`flap.ts`): a piece on the layer over the tail (`shoulder`), so it
  stays with the body while the tail swings under it. The tail nudges it a few
  degrees, a moment late (`nudgeFlap`, `champion-redesign/rig-limbs.ts`), where it
  has that layer to itself; one that shares it with a collar or a cape hangs
  still. It is there on Low and with Reduce motion too, where it hangs still.
- **None**: the four or five commons, and costumes that end above the root. They
  are listed in `champion-redesign/plush/open-backs.ts`, and
  `tests/unit/tails-behind.test.ts` fails when a costume is on that list and also
  says `overTail`, or on neither.
