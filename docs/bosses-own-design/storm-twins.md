# The Storm Twins, as built

**Two living umbrellas** are what the game draws
(`apps/client/src/boss-redesign/twins-umbrella/`, chosen in
`boss-redesign/in-use.ts`). The fight is unchanged: hit areas, timings, damage
and warnings are the server's, and none of its files changed. They replaced
a plug and its outlet, whose drawing left the code on 28 December.

- **Fizz** is yellow, flung open and hopping on its crook, giddy.
  **Crackle** is blue, half shut, tall and dripping, sulking in a puddle. Each
  is told by outline alone.
- Look `umbrella` in the boss scripts draws them from the code,
  `umbrella@shipped` from the shipped picture.

## Their anatomy

- The crook carries the weight. The pole is one straight line from the tip to
  the crook in every pose, and a side's eight ribs are one length.
- The whole face stays on the cloth, however it is turned or squashed. No
  pointed teeth in any mood, and no red in Crackle's mouth.
- `tests/unit/boss-redesign-twins-umbrella.test.ts` holds all of it.

## What the fight does with them

| Moment          | What they do                                                                                                                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Link Beam, far  | Their tips lean together and each crook comes round to the other. The rope is tied to the crooks and runs low along the lane that hurts, round a post too. A forked bolt jumps from tip to tip, about 3 a second |
| Link Beam, near | They hook their crooks together and lean out. No rope is drawn between them, only the current over them                                                                                                          |
| Polarity        | Fizz is flung open and Crackle folds, for as long as the raiders are marked                                                                                                                                      |
| Anger           | Ribs bend, then patches and light come into the cloth                                                                                                                                                            |
| Exposed         | Blown inside out                                                                                                                                                                                                 |
| Beaten          | Rain, a bent rib and a cap come off them, with one last little spark. Then they lean on each other, folded and buttoned                                                                                          |

With Reduce motion they strike no attack poses; the warnings and hits still show.

## The page

2048 × 593 px, 4.6 MB in memory (the first take was 7.0 MB). What it shares:

- An angry cloth that isn't torn is the calm one, tinted (`TINTS`, `palette.ts`).
- An eighth of a turn, and the back, show the front's cloth (`clothView`,
  `pieces.ts`): eight panels look alike there.
- The strap is a piece of its own over the folded cloth.

## Their marks, for the comics

In the battle's pixels at scale 1, calm and at rest, about: Fizz hops. `x` is
from the twin's middle, screen right positive; "up" is above the point on the
floor under it.

| Twin, view     | Between the eyes | Mouth       | Tip    |
| -------------- | ---------------- | ----------- | ------ |
| Fizz, front    | x 10, up 105     | x 10, up 84 | up 168 |
| Fizz, side     | x 40, up 104     | x 36, up 83 | up 168 |
| Crackle, front | x 2, up 78       | x 2, up 58  | up 169 |
| Crackle, side  | x 22, up 78      | x 19, up 58 | up 169 |

## Their films

`npx tsx scripts/boss-redesign/clip.ts <out> <scene> game`, scenes `twins-link-far`,
`twins-link-near`, `twins-link-bent`, `twins-attacks`, `twins-together`
(Ascendant), `twins-last-chapter`, all six in one film: `storm-twins-umbrella-high.mp4`
and `storm-twins-umbrella-low.mp4`. Stills of them: `storm-twins-umbrella-moments.webp`.
Every mood, from the front and the side: `storm-twins-umbrella-faces.webp`.

## Every picture that shows them

[storm-twins-pictures.md](storm-twins-pictures.md): what is redrawn, and what
still shows an older pair.

Films of the entrance and the victory: `storm-twins-umbrella-entrance.mp4`,
`storm-twins-umbrella-victory.mp4`; the frame at every star level:
`storm-twins-umbrella-frame.webp`; the avatars, over the ones before them:
`storm-twins-umbrella-avatars.webp`.
