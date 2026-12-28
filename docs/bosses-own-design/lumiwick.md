# Lumiwick: the balloon that toasts marshmallows

The Lumiwick (`emberwing`) of version 2.0, sheet B of 27 December 2026: a paper
balloon that hung a brazier under itself so it need never land, and toasts a
marshmallow over it. Its code is
`apps/client/src/boss-redesign/lumiwick-balloon/`. The first 2.0 lantern stays
as look `a`.

- A raid, in motion: [on a good phone](lumiwick-balloon-raid.mp4) and
  [on Low](lumiwick-balloon-raid-low.mp4): toasting and admiring, Ember Rain,
  Flame Ring, a new chapter
- [Every view, anger and end](lumiwick-balloon-sheet.webp)
- [Every picture that shows it](lumiwick-pictures.md)

## How it is built, the same from every side

- The fire in the bowl holds the paper up; the bowl hangs from the gold hoop by
  three chains, which never stretch over 1.1 times their length.
- Two ribbons grow from eyelets on the hoop. The one on screen right is wrapped
  round the skewer; the other trails. A ribbon keeps its length in every pose.
- Far to near, in every view: far ribbon and chain, paper, coals and fire, bowl,
  near chains, heart, near ribbon with the marshmallow. From behind it has no
  face.
- `tests/unit/lumiwick-balloon-anatomy.test.ts` holds all of this.

## Its marks, for the comics

In the battle's pixels at scale 1, toasting at rest. `x` is from its middle,
screen right positive; "up" is above the foot of its bowl. Side is facing screen
right: facing left mirrors all of it, the marshmallow too.

| Chapter, view | Eyes                 | Mouth       | Heart       | Marshmallow |
| ------------- | -------------------- | ----------- | ----------- | ----------- |
| 1, front      | x −22 and 29, up 118 | x 3, up 95  | x 2, up 67  | x 20, up 47 |
| 1, side       | x 65, up 117         | x 66, up 95 | x 40, up 66 | x −7, up 51 |
| 3, front      | x −23 and 30, up 116 | x 2, up 92  | x 2, up 66  | x 21, up 46 |
| 3, side       | x 73, up 111         | x 71, up 93 | x 45, up 62 | x −4, up 50 |

- An eye is 30 wide in front. The paper is 155 across at its widest, up 121 or
  so; the bowl's rim is up 31.
- The valve on its cap, where effects leave it (`crest`), is up 182 in chapter 1
  and 178 in chapter 3; the top of its flagpole is about 18 higher. The flag is
  red with two points and a marshmallow on it.
- No pointed teeth, in any mood (the owner, 27 December): a smile and a tongue,
  and angry, one flat even row.
- Held up to be admired, the marshmallow is beside its cap, on screen right. It
  goes up and down outside its cheek, never over an eye.
- Its attacks leave from the coals (`fire`), up 41.

All worked out from the rig.
