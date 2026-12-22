# Where shots leave the body: today and Champions 2.0

For the skill art (branches `claude/skills-upgrade-a`, `-b`, `-c`). Measured on
the game's own rig by `scripts/champion-redesign/cast-points.ts`
(`claude/champions-2-0`), bare champions, at the fullest moment of each strike
(40% into the move). Pixels are court units: a fighter is about 48 wide and the
camera is not zoomed. "Side" is facing left or right; they match within 2 px.

## Moved 10 px or more

"Where now" is `x, y` from the fighter's middle, `+x` toward the target from
the side, `+x` to the right of the picture from the front and back, y down.

From the side the near paw used to swing back in many skills. In 2.0 every
strike reaches toward the target, so most of these moved for the better.

| Champion | View | What | Moved (px) | Where now |
| --- | --- | --- | --- | --- |
| Astrabun | side | mallet's head, every move | 41 to 47 | 26 to 33, -2 to 3: in front; it was behind |
| Tidefin | side | fin blade's tip, every move | 14 to 34, from today's paw | 18 to 24, -5 (ultimate -9) |
| Tidefin | back | fin blade's tip, every move | 21 to 23, from today's paw | -17 to -21, -8 to -16 |
| Mossloth | side | near claws, all skills | 27 | 12, 9 (ultimate 5) |
| Pangrove | side | near paw, all skills | 23 | 10, 3 (ultimate -1) |
| Shadopus | side | near arm, every move | 22 to 23 | 6 to 13, 7 to 8 (ultimate 3): in front; it was behind |
| Wombolder | side | near paw, skills 1, 3, ultimate | 22 | 10, 3 (ultimate -1) |
| Duskveil | side | near hand, ultimate | 22 | 11, -6 |
| Cindrake | side | near paw, skills 1, 2, ultimate | 19 to 21 | 8, 3 / 1 / -2 |
| Voltkit | side | near paw, ultimate | 20 | 9, 0 |
| Auralynx | side | near paw, skill 3, ultimate | 20 | 9, 1 and 5, -5 |
| Lumoth | side | near paw, skills 2, 3, ultimate | 20 | 9, 1 (ultimate -3) |
| Pyranda | side | near paw, skill 3, ultimate | 20 | 8, 2 (ultimate -2) |
| Coilemur | side | near paw, skills 2, 3 | 20 | 8, 2 |
| Terradon | side | near paw, skills 1, 2, ultimate | 18 to 19 | 8, 2 (ultimate -2) |
| Coilemur | all | tail's end | 15 to 19 | lower: the tail curls over. Its spark hangs in the curl, about 7 in and 20 down from today's light (read off the picture) |
| Glacelle | side | both fins | up to 17 | spread behind the body |
| Sunbara | side | near paw in the ultimate, far paw in skills 2 and 3 | 10 to 16 | -1, 7; 7, 12 |
| Mossloth | back | claws, all skills | 10 to 14 | 2 and -5, 16 |
| Duskveil | back | hands, ultimate | 10 to 12 | 6 and -8, 2 |
| Cindrake | front | tail's flame, every move | 10 to 11 | 24, 1 in the basic: further out and lower, clear of the wing (8 to 9 px from the side, 5 from behind) |
| Halcyra | front, side | wing tips, some moves | 9 to 11 | see the full table |
| Glacelle | back | fins, all skills | 10 | see the full table |

Everything else moved less than 10 px. Every number is in [full-table.md](full-table.md),
every position in `cast-points.json` (`[x, y]` from the fighter's middle in the
picture, y down).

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
