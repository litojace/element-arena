# Where shots leave the body: today and Champions 2.0

For the skill art (branches `claude/skills-upgrade-a`, `-b`, `-c`). Measured on
the game's own rig by `scripts/champion-redesign/cast-points.ts`
(`claude/champions-2-0`), bare champions, at the fullest moment of each strike
(40% into the move). Pixels are court units: a fighter is about 48 wide and the
camera is not zoomed. "Side" is facing left or right; they match within 2 px.

## Moved 10 px or more

Measured again on 23 Dec 2026 at `claude/champions-2-0` acf07e69f. **This replaces the
table of 22 Dec**: the arms have been drawn and posed anew since, so most paws are
elsewhere, above all from the front and from behind, where they no longer hide behind
the body.

Both columns list the basic attack, skills 1, 2 and 3, and the ultimate. "Where now" is
`x, y` from the fighter's middle, y down: from the side `+x` is toward the target, from the
front and back `+x` is to the right of the picture. "Right arm" is the rig's `armR`: at
the right of the picture from the front, and the near arm from the side.

| Champion | View | What | Moved (px) | Where now |
| --- | --- | --- | --- | --- |
| Voltkit | side | left arm | 13 / 14 / 21 / 13 / 2 | 12, 6 · 13, 6 · 15, 6 · 14, 5 · 15, 1 |
| Voltkit | side | right arm | 2 / 4 / 9 / 2 / 16 | 2, 7 · 2, 7 · 4, 8 · 4, 7 · 4, 3 |
| Voltkit | back | left arm | 6 / 6 / 5 / 5 / 20 | -17, 3 · -18, 2 · -14, -8 · -17, 2 · -18, -8 |
| Voltkit | back | right arm | 7 / 7 / 5 / 5 / 20 | 19, 0 · 19, -2 · 16, -6 · 17, 5 · 18, -4 |
| Voltkit | front | left arm | 6 / 5 / 4 / 6 / 12 | -17, 2 · -11, 7 · -17, 1 · -17, 3 · -14, 2 |
| Voltkit | front | right arm | 4 / 3 / 4 / 6 / 13 | 15, 4 · 16, 3 · 17, 1 · 17, 3 · 14, 2 |
| Cindrake | side | right arm | 4 / 19 / 21 / 3 / 20 | 13, 3 · 8, 3 · 9, 0 · 9, 1 · 8, -2 |
| Cindrake | back | left arm | 9 / 18 / 17 / 9 / 19 | -16, -5 · -16, -4 · -11, -11 · -9, -8 · -15, -11 |
| Cindrake | back | right arm | 10 / 18 / 17 / 8 / 18 | 15, -8 · 16, -3 · 13, -8 · 12, -6 · 16, -7 |
| Cindrake | front | left arm | 7 / 11 / 17 / 4 / 12 | -16, 5 · -13, 7 · -17, 1 · -17, 1 · -14, 2 |
| Cindrake | front | right arm | 4 / 11 / 17 / 4 / 13 | 15, 9 · 13, 7 · 17, 1 · 17, 1 · 14, 2 |
| Cindrake | front | tail | 11 / 11 / 11 / 10 / 11 | 24, 1 · 24, -3 · 24, -3 · 24, -1 · 24, -8 |
| Tidefin | side | right arm | 18 / 15 / 34 / 34 / 20 | 19, -5 · 24, -5 · 21, -5 · 21, -5 · 21, -9 |
| Tidefin | back | right arm | 21 / 23 / 22 / 22 / 22 | -18, -9 · -21, -12 · -18, -11 · -18, -11 · -17, -16 |
| Tidefin | front | left arm | 4 / 13 / 13 / 13 / 3 | -16, 4 · -15, 5 · -15, 5 · -15, 5 · -15, 1 |
| Auralynx | side | right arm | 5 / 4 / 4 / 21 / 21 | 19, 1 · 4, 0 · 15, 1 · 10, -1 · 6, -6 |
| Auralynx | back | left arm | 12 / 12 / 12 / 22 / 22 | -19, -10 · -15, -7 · -19, -11 · -17, -13 · -13, -18 |
| Auralynx | back | right arm | 13 / 13 / 13 / 22 / 22 | 21, -15 · 13, -11 · 15, -17 · 18, -10 · 15, -15 |
| Auralynx | front | left arm | 12 / 6 / 6 / 12 / 12 | -19, -3 · -7, 3 · -11, 8 · -14, 3 · -10, -3 |
| Auralynx | front | right arm | 4 / 4 / 4 / 12 / 12 | 19, 6 · 13, -1 · 16, 4 · 14, 3 · 10, -3 |
| Lumoth | side | left arm | 13 / 14 / 3 / 3 / 3 | 13, 3 · 13, 3 · 15, 2 · 15, 2 · 15, -2 |
| Lumoth | side | right arm | 2 / 4 / 19 / 19 / 19 | 5, 4 · 5, 4 · 7, 3 · 7, 3 · 7, 0 |
| Lumoth | back | left arm | 6 / 7 / 20 / 20 / 20 | -17, -1 · -17, -2 · -18, -7 · -18, -7 · -18, -11 |
| Lumoth | back | right arm | 8 / 8 / 20 / 20 / 20 | 18, -4 · 18, -6 · 18, -4 · 18, -4 · 18, -7 |
| Lumoth | front | left arm | 6 / 5 / 12 / 12 / 12 | -17, -2 · -11, 3 · -14, 3 · -14, 3 · -14, -1 |
| Lumoth | front | right arm | 4 / 3 / 13 / 13 / 13 | 15, 1 · 16, -1 · 14, 3 · 14, 3 · 14, -1 |
| Terradon | side | left arm | 14 / 1 / 2 / 21 / 1 | 20, 7 · 15, 2 · 15, 2 · 16, 1 · 15, -1 |
| Terradon | side | right arm | 4 / 20 / 21 / 5 / 20 | 15, 3 · 9, 1 · 9, 1 · 9, 1 · 9, -2 |
| Terradon | front | left arm | 6 / 15 / 14 / 3 / 13 | -18, 9 · -16, 7 · -15, 7 · -18, 1 · -14, 3 |
| Terradon | front | right arm | 3 / 13 / 15 / 2 / 15 | 16, 10 · 14, 7 · 15, 7 · 18, 1 · 15, 3 |
| Duskveil | side | right arm | 6 / 6 / 6 / 9 / 22 | 9, 0 · 10, -1 · 10, -1 · 12, -1 · 11, -6 |
| Duskveil | back | left arm | 4 / 4 / 4 / 6 / 10 | -18, 0 · -19, -2 · -19, -2 · -21, -14 · -8, 2 |
| Duskveil | back | right arm | 7 / 8 / 8 / 7 / 12 | 22, -2 · 24, -4 · 24, -4 · 23, -11 · 6, 3 |
| Coilemur | side | right arm | 4 / 3 / 20 / 20 / 3 | 13, 3 · 7, 1 · 8, 1 · 8, 1 · 9, -3 |
| Coilemur | side | tail | 16 / 16 / 17 / 17 / 15 | -16, -12 · -23, -11 · -22, -12 · -22, -12 · -22, -13 |
| Coilemur | back | left arm | 7 / 8 / 21 / 21 / 7 | -18, -2 · -18, 0 · -18, -5 · -18, -5 · -13, -13 |
| Coilemur | back | right arm | 8 / 8 / 18 / 18 / 7 | 16, -7 · 16, -3 · 17, -2 · 17, -2 · 14, -10 |
| Coilemur | back | tail | 16 / 16 / 17 / 17 / 15 | -23, -13 · -22, -10 · -22, -12 · -22, -12 · -22, -13 |
| Coilemur | front | left arm | 8 / 5 / 12 / 12 / 4 | -16, 5 · -11, 6 · -13, 6 · -13, 6 · -17, -3 |
| Coilemur | front | right arm | 4 / 3 / 13 / 13 / 4 | 15, 9 · 16, 3 · 14, 6 · 14, 6 · 17, -3 |
| Coilemur | front | tail | 19 / 19 / 19 / 19 / 17 | 25, -2 · 25, -7 · 25, -7 · 25, -7 · 25, -8 |
| Pyranda | side | right arm | 3 / 5 / 5 / 20 / 20 | 6, 3 · 8, 3 · 8, 3 · 8, 2 · 8, -2 |
| Glacelle | side | left arm | 6 / 16 / 16 / 17 / 16 | -14, -14 · -7, -15 · -7, -15 · -17, -3 · -7, -18 |
| Glacelle | side | right arm | 8 / 15 / 15 / 1 / 15 | -18, 0 · -16, 4 · -16, 4 · -9, -12 · -16, 1 |
| Glacelle | back | left arm | 1 / 10 / 10 / 11 / 10 | -19, -8 · -16, -10 · -16, -10 · -21, 3 · -16, -14 |
| Glacelle | back | right arm | 4 / 10 / 10 / 10 / 10 | 19, -6 · 17, -7 · 17, -7 · 21, 3 · 17, -11 |
| Halcyra | side | right arm | 9 / 11 / 2 / 1 / 2 | -5, 13 · -4, 14 · -17, 3 · -15, 3 · -17, -1 |
| Halcyra | back | tail | 9 / 9 / 9 / 10 / 9 | -2, 19 · -2, 19 · -2, 19 · -2, 18 · -2, 15 |
| Halcyra | front | left arm | 2 / 2 / 10 / 9 / 10 | -18, 6 · -20, 6 · -5, 13 · -6, 14 · -5, 9 |
| Halcyra | front | right arm | 4 / 5 / 10 / 9 / 10 | 24, 3 · 27, -1 · 4, 13 · 5, 14 · 4, 8 |
| Sunbara | side | left arm | 6 / 7 / 16 / 10 / 4 | 7, 11 · 6, 11 · 7, 12 · 8, 11 · 14, 3 |
| Sunbara | side | right arm | 2 / 3 / 8 / 1 / 13 | 4, 7 · 4, 6 · 6, 6 · 6, 6 · -1, 7 |
| Astrabun | side | right arm | 47 / 41 / 41 / 45 / 41 | 33, 3 · 28, 2 · 28, 2 · 26, 2 · 28, -2 |
| Astrabun | front | left arm | 2 / 13 / 13 / 5 / 13 | -14, 11 · -15, 5 · -15, 5 · -12, 6 · -15, 1 |
| Wombolder | side | right arm | 5 / 22 / 4 / 22 / 22 | 15, 3 · 9, 1 · 8, 1 · 9, 1 · 9, -2 |
| Wombolder | back | left arm | 7 / 23 / 7 / 23 / 23 | -20, 0 · -21, -4 · -20, 2 · -21, -4 · -21, -8 |
| Wombolder | back | right arm | 9 / 23 / 9 / 23 / 23 | 21, -6 · 21, 0 · 21, -3 · 21, 0 · 21, -4 |
| Wombolder | front | left arm | 3 / 12 / 8 / 12 / 12 | -20, 8 · -15, 7 · -12, 7 · -15, 7 · -15, 3 |
| Wombolder | front | right arm | 6 / 12 / 5 / 12 / 12 | 16, 10 · 15, 7 · 18, 3 · 15, 7 · 15, 3 |
| Shadopus | side | right arm | 22 / 22 / 22 / 22 / 22 | 13, 8 · 6, 7 · 13, 8 · 8, 7 · 8, 3 |
| Pangrove | side | left arm | 16 / 4 / 4 / 4 / 4 | 21, 4 · 16, -1 · 16, -1 · 16, -1 · 16, -5 |
| Pangrove | side | right arm | 5 / 23 / 23 / 23 / 23 | 15, 3 · 9, 1 · 9, 1 · 9, 1 · 9, -2 |
| Pangrove | back | left arm | 3 / 18 / 18 / 18 / 18 | -14, 3 · -16, 1 · -16, 1 · -16, 1 · -16, -3 |
| Pangrove | back | right arm | 3 / 18 / 18 / 18 / 18 | 17, -1 · 16, 4 · 16, 4 · 16, 4 · 16, 1 |
| Pangrove | front | left arm | 4 / 15 / 15 / 15 / 15 | -14, 10 · -15, 7 · -15, 7 · -15, 7 · -15, 3 |
| Pangrove | front | right arm | 5 / 14 / 14 / 14 / 14 | 16, 10 · 15, 7 · 15, 7 · 15, 7 · 15, 3 |
| Mossloth | side | right arm | 4 / 27 / 27 / 27 / 27 | 10, 10 · 12, 9 · 12, 9 · 12, 9 · 12, 5 |
| Mossloth | back | left arm | 5 / 14 / 14 / 14 / 14 | -19, 10 · -5, 16 · -5, 16 · -5, 16 · -5, 12 |
| Mossloth | back | right arm | 1 / 10 / 10 / 10 / 10 | 23, 7 · 2, 17 · 2, 17 · 2, 17 · 2, 13 |

What the arms hold: Astrabun's right arm is its mallet's head, which was behind it from
the side and is now in front. Tidefin's is its fin blade's tip, measured against today's
paw. Coilemur's tail curls over, and its spark hangs in the curl, about 7 px in and 20
down from today's light (read off the picture).

From the side, in the basic attack and skill 1, Halcyra's wing hangs down, so its tip (`armR`)
is right over its feet. The point is on the tip; the rig's own casting light is on the wing's
front edge, about -2, 9 in the basic attack (read off the picture).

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
- **Voltkit's paws** (72 and 128, 136): 3 to 6 px from the front, 12 to 13 in the
  ultimate; from the side and from behind see the table.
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

These are the bare champions, with their own mallet, blade and lantern. The costumes whose prop
ends more than 6 px from these points are in [props.md](props.md).
