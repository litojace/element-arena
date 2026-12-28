# Hips, legs and feet of Voltkit, Pyranda and Mossloth

Beside [arm-guide.md](arm-guide.md), with the same rule: **where the guide and the game's own approved drawing differ, the game wins.** It comes from a second guide the owner had written on 28 December, as read and corrected by the coordinating session. The code's own numbers are in `scripts/series/engine/legs.ts`, `engine/gait.ts`, `engine/ground-shade.ts` and `props/foot.ts`.

T is from the neck's seam under the chin to the bottom of the feet, W the belly's widest: 60.5 and 61 (56 from the side) art units; a rig unit is 1 / 0.43 of one.

Only a leg that really fails a check below is fixed. What the owner approved stays as it is: the sitting pose (bottom and legs), the big short feet, walking that belongs to the ground, and the clinging version on the pole.

## The guide beside the game

The film's column is worked out from the code's constants, not measured on a picture.

| What                       | Guide                                     | Game and film                                                      |
| -------------------------- | ----------------------------------------- | ------------------------------------------------------------------ |
| Hip below the seam         | 76% T                                     | 58% T, inside the torso                                            |
| Hip from the middle, front | 24% W                                     | 28% W                                                              |
| Hips from the side         | both at 48% W                             | one height, each 22% W from the middle, the far one ahead          |
| Leg with its foot          | 22–26% T                                  | 47% T from the hip's joint; most of its upper half is in the torso |
| Longest a leg may get      | never longer                              | 8% over that (`LONGEST`)                                           |
| Foot's width, front        | 38–42% W                                  | 49% W, approved on 27 December                                     |
| Shadow of one who stands   | 110% of the stance                        | soft: half as dark at about 160% of the stance from the front      |
| Shadow in the air          | about 75% wide in a run, 60–70% in a jump | 6% narrower and paler a rig unit: 81–87% in a run, 70% in the trip |

## Take from it

- Weight and speed come from the lean, the foot's angle and the shadow, never from a longer leg.
- **Profile:** both hips at one height, the far foot a little ahead of the near one.
- **Three quarters:** the near foot is 2–3% T lower in the picture.
- **Balance:** the head's weight is over the planted foot or between the feet; if not, the torso clearly leans that way.
- **Walk:** compact, about 25 degrees each way; Mossloth about half of that, with almost no bounce. The passing foot is clear of the ground.
- **Run:** the torso leans about 15 degrees forward, both feet leave the ground for a moment, and the landing squashes on a flat foot.
- **Skid:** heels dig in, the body leans back. **Trip:** the feet go up behind, higher than the torso.
- **Shadow:** it stays on the floor.
- **Order, side:** far leg, torso, near leg with an open hip. **From behind:** legs under the body, tail or moss over the rump.

## Where the guide is not followed

1. Its foot is too small, and its hips are not the game's.
2. Its walk is out of order: it lowers the body in the passing frame. The body is lowest just after contact, when the front leg takes the weight, passes through the middle, and is highest just after passing. Both steps rise and sink alike, or it limps.
3. Its front sitting drawing is two ovals under the torso.
4. Upside down it hangs by its feet. Ours clings, cheek at the pole.
5. It draws no claws on feet, and neither do we. Mossloth's three claws stay on the hands in every shot.

## To check in the walk

`riseOf` in `engine/gait.ts` puts the body lowest when it is right over the foot that is down, and highest between two steps. That suits a run. By point 2 a walk is the other way round. Both steps are alike, so nothing limps. The owner has approved the walk, so it changes only once that is decided.

## Six more checks for every shot

1. Leg length constant
2. Hips level in profile
3. Soles flat where they stand
4. Near foot lower in three quarters
5. Shadow on the floor, narrower in the air
6. A lean when running or skidding
