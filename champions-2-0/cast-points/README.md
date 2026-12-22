# Where shots leave the body: today and Champions 2.0

For the skill art (branches `claude/skills-upgrade-a`, `-b`, `-c`). Measured on
the game's own rig by `scripts/champion-redesign/cast-points.ts`
(`claude/champions-2-0`), bare champions, at the fullest moment of each strike
(40% into the move). Pixels are court units: a fighter is about 48 wide and the
camera is not zoomed. "Side" is facing left or right; they match within 2 px.

## Moved 10 px or more

| Champion | View | What | Moved (px) | Where it is now |
| --- | --- | --- | --- | --- |
| Astrabun | side | mallet's head | 39 to 47 | in front of the body; it was behind |
| Tidefin | side | near arm | 15 to 31 | the fin blade points forward, its tip about 18 ahead of the middle; measured from today's paw |
| Tidefin | back | right arm | 21 to 23 | blade's tip on the left of the picture; measured from today's paw |
| Shadopus | side | near arm | 22 to 23 | in front of the body; it was behind |
| Coilemur | all | tail's end | 15 to 19 | lower: the tail curls over. Its spark hangs in the curl, about 7 in and 20 down from today's light (read off the picture) |
| Glacelle | side | both fins | up to 17 | spread behind the body |
| Voltkit | side | near paw, ultimate | 15 | stays low, in front of the chest |
| Auralynx | side | near paw, skill 3 and ultimate | 15 | the same |
| Lumoth | side | near paw, skills 2, 3 and ultimate | 15 | the same |
| Sunbara | side | near paw in the ultimate, far paw in skills 2 and 3 | 10 to 16 | the same |
| Cindrake | side | near paw, skills 1, 2 and ultimate | 10 to 16 | the same |
| Duskveil | side, back | paws, ultimate | 11 to 14 | the near paw is forward |
| Pangrove, Wombolder, Terradon | side | near paw, most skills | 10 to 13 | lower |
| Coilemur, Pyranda | side | near paw, two moves each | 12 | lower |
| Mossloth | side, back | claws, all skills | 10 to 14 | lower |
| Halcyra | front, side | wing tips, some moves | 10 to 11 | |
| Glacelle | back | fins, some skills | 10 | |

Everything else moved less than 10 px; most moved 2 to 6. Every number is in
[full-table.md](full-table.md), every position in `cast-points.json`
(`[x, y]` from the fighter's middle, y down).

## Mouths and beaks

`mouths.png` puts one same point on today's face and on the new one. From the
front the mouth stays within 1 px. From the side it is within 2 px, except
Auralynx (about 4 px further forward) and Lumoth (about 3 px). These were read
off the picture, not measured by the script.

## Points your branches already use

- **Voltkit's tail tip** (`tail`, 168, 84): the spark moved 3 to 4 px, 7 from behind.
- **Voltkit's paws** (72 and 128, 136): 3 to 5 px from the front; from the side
  see the table.
- **Tidefin's blade** (`armR`, 151, 92): right from the front in both designs.
  From the side and from behind that front point does not land on the blade,
  in today's art either: `partPoint` doesn't turn an arm's point with the view.
- **Tidefin's gills** (`ears`, 48 and 152, 84): `ears` still answers, but from the
  front and the back the 2.0 gills are drawn on `earFar`, behind the head, and
  their tips are nearer it (about x 30 and 170 for the middle pair).

## One shared set of points

There is none yet. The 2.0 rig keeps some points per champion in
`apps/client/src/champion-redesign/registry.ts` (`propHead`, `sideBlade`,
`poleTop`), for the props only. Tell us the names you want and 2.0 can carry
them there, per view, for `partPoint` to read.

In `cast-points.png` a dot over a head or a body marks a limb hidden behind it.
