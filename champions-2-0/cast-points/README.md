# Where shots leave the body: today and Champions 2.0

For the skill art (branches `claude/skills-upgrade-a`, `-b`, `-c`). Measured on
the game's own rig by `scripts/champion-redesign/cast-points.ts`
(`claude/champions-2-0`), bare champions, at the fullest moment of each strike
(40% into the move). Pixels are court units: a fighter is about 48 wide and the
camera is not zoomed. "Side" is facing left or right; they match within 2 px.

## Moved 10 px or more

Measured on 25 Dec 2026 with the new shoulders, wings and back weapon in (`claude/arms-2-0`,
47403c0b2). **This replaces the table of 23 Dec.** Against that one, the largest changes are
Mossloth's arms in every skill (up to 24 px: they reach out now, and no longer cross the
belly) and Tidefin (its blade is drawn from its back: see below); Voltkit, Cindrake,
Auralynx, Lumoth and Mossloth's near paw from the side moved 7 to 11 px. The rest moved
less than 8.

Both columns list the basic attack, skills 1, 2 and 3, and the ultimate. "Where now" is
`x, y` from the fighter's middle, y down: from the side `+x` is toward the target, from the
front and back `+x` is to the right of the picture. "Right arm" is the rig's `armR`: at
the right of the picture from the front, and the near arm from the side.

| Champion | View | What | Moved (px) | Where now |
| --- | --- | --- | --- | --- |
| Voltkit | side | left arm | 17 / 18 / 21 / 18 / 4 | 14, -1 · 14, -1 · 16, 0 · 16, -1 · 16, -5 |
| Voltkit | side | right arm | 9 / 7 / 8 / 13 / 25 | 11, 2 · 11, 2 · 13, 3 · 13, 1 · 13, -2 |
| Voltkit | back | left arm | 3 / 3 / 1 / 3 / 19 | -16, 6 · -17, 4 · -17, -5 · -16, 4 · -18, -5 |
| Voltkit | back | right arm | 4 / 4 / 1 / 3 / 19 | 19, 3 · 19, 2 · 19, -2 · 15, 7 · 18, -1 |
| Voltkit | front | left arm | 3 / 3 / 3 / 3 / 16 | -16, 4 · -16, 4 · -19, 1 · -16, 5 · -17, 0 |
| Voltkit | front | right arm | 3 / 2 / 3 / 3 / 16 | 18, 2 · 18, 1 · 19, 1 · 15, 5 · 17, 0 |
| Cindrake | side | left arm | 17 / 4 / 4 / 22 / 3 | 21, 1 · 16, 0 · 16, -1 · 16, 1 · 16, -4 |
| Cindrake | side | right arm | 7 / 21 / 21 / 3 / 21 | 14, -1 · 9, -1 · 9, -2 · 9, 0 · 9, -6 |
| Cindrake | back | left arm | 4 / 18 / 21 / 2 / 19 | -16, 2 · -18, 2 · -18, -7 · -17, -6 · -19, -5 |
| Cindrake | back | right arm | 4 / 18 / 22 / 2 / 19 | 19, -2 · 18, 4 · 20, -3 · 19, -2 · 19, 0 |
| Cindrake | front | left arm | 3 / 15 / 18 / 3 / 16 | -16, 10 · -17, 5 · -19, 1 · -19, 1 · -17, 0 |
| Cindrake | front | right arm | 2 / 15 / 18 / 3 / 16 | 18, 7 · 17, 5 · 19, 1 · 19, 1 · 17, 0 |
| Cindrake | front | tail | 11 / 11 / 11 / 10 / 11 | 24, 1 · 24, -3 · 24, -3 · 24, -1 · 24, -8 |
| Tidefin | side | left arm | 17 / 4 / 4 / 4 / 19 | 14, -1 · 16, -1 · 16, -1 · 16, -1 · 16, -5 |
| Tidefin | side | right arm | – / – / – / – / – | 7, -1 · 12, -2 · 9, -2 · 9, -2 · 9, -6 |
| Tidefin | side | blade's tip | 31 / 31 / 47 / 47 / 32 | 34, 6 · 39, 5 · 36, 5 · 36, 5 · 36, 1 |
| Tidefin | back | right arm | – / – / – / – / – | -11, 11 · -17, 8 · -13, 9 · -13, 9 · -13, 5 |
| Tidefin | back | blade's tip | 35 / 39 / 38 / 38 / 36 | -43, 1 · -45, -11 · -42, -8 · -42, -8 · -42, -11 |
| Tidefin | front | left arm | 4 / 16 / 16 / 16 / 3 | -17, 4 · -18, 4 · -18, 4 · -18, 4 · -18, 0 |
| Tidefin | front | right arm | – / – / – / – / – | 18, 2 · 22, -1 · 18, 4 · 18, 4 · 18, 0 |
| Tidefin | front | blade's tip | 27 / 39 / 30 / 30 / 27 | 36, -28 · 26, -38 · 37, -27 · 37, -27 · 36, -32 |
| Auralynx | side | left arm | 18 / 16 / 19 / 4 / 4 | 22, -3 · 15, -3 · 22, -2 · 17, -4 · 17, -9 |
| Auralynx | side | right arm | 5 / 11 / 7 / 25 / 28 | 18, -1 · 11, -1 · 18, 0 · 13, -2 · 13, -7 |
| Auralynx | back | left arm | 3 / 4 / 4 / 20 / 20 | -17, -1 · -15, 2 · -18, -2 · -20, -3 · -16, -9 |
| Auralynx | back | right arm | 5 / 5 / 5 / 20 / 20 | 25, -6 · 18, -2 · 21, -8 · 20, 0 · 16, -5 |
| Auralynx | front | left arm | 3 / 2 / 2 / 16 / 16 | -17, 6 · -14, 2 · -17, 7 · -18, 1 · -15, -4 |
| Auralynx | front | right arm | 2 / 1 / 1 / 17 / 17 | 23, 4 · 15, -2 · 19, 3 · 18, 1 · 15, -4 |
| Lumoth | side | left arm | 17 / 18 / 3 / 3 / 3 | 14, -3 · 14, -3 · 16, -4 · 16, -4 · 16, -7 |
| Lumoth | side | right arm | 9 / 7 / 25 / 25 / 25 | 11, -1 · 11, -1 · 13, -2 · 13, -2 · 13, -5 |
| Lumoth | back | left arm | 2 / 2 / 18 / 18 / 18 | -15, 3 · -16, 2 · -17, -2 · -17, -2 · -17, -7 |
| Lumoth | back | right arm | 3 / 3 / 18 / 18 / 18 | 18, 1 · 19, -1 · 17, 1 · 17, 1 · 17, -3 |
| Lumoth | front | left arm | 3 / 2 / 15 / 15 / 15 | -15, 1 · -15, 1 · -17, 1 · -17, 1 · -17, -3 |
| Lumoth | front | right arm | 2 / 2 / 15 / 15 / 15 | 17, -1 · 18, -2 · 17, 1 · 17, 1 · 17, -3 |
| Terradon | side | left arm | 19 / 5 / 5 / 23 / 5 | 23, 1 · 17, -1 · 17, -1 · 17, 1 · 18, -5 |
| Terradon | side | right arm | 7 / 22 / 22 / 4 / 22 | 16, -1 · 9, -3 · 9, -3 · 9, -1 · 10, -6 |
| Terradon | front | left arm | 5 / 18 / 18 / 1 / 19 | -18, 10 · -20, 4 · -20, 4 · -20, 0 · -20, 0 |
| Terradon | front | right arm | 3 / 19 / 19 / 1 / 18 | 21, 7 · 19, 4 · 20, 4 · 20, 0 · 19, 0 |
| Duskveil | side | right arm | 6 / 6 / 6 / 9 / 22 | 9, 0 · 10, -1 · 10, -1 · 12, -1 · 11, -6 |
| Duskveil | back | left arm | 4 / 4 / 4 / 6 / 10 | -18, 0 · -19, -2 · -19, -2 · -21, -14 · -8, 2 |
| Duskveil | back | right arm | 7 / 8 / 8 / 7 / 12 | 22, -2 · 24, -4 · 24, -4 · 23, -11 · 6, 3 |
| Coilemur | side | left arm | 18 / 19 / 4 / 4 / 22 | 21, 0 · 14, -1 · 16, -1 · 16, -1 · 16, -3 |
| Coilemur | side | right arm | 7 / 5 / 21 / 21 / 3 | 14, -1 · 7, -1 · 9, -2 · 9, -2 · 9, -4 |
| Coilemur | side | tail | 16 / 16 / 17 / 17 / 15 | -16, -12 · -23, -11 · -22, -12 · -22, -12 · -22, -13 |
| Coilemur | back | left arm | 3 / 3 / 20 / 20 / 3 | -17, 3 · -18, 5 · -20, 0 · -20, 0 · -19, -11 |
| Coilemur | back | right arm | 3 / 3 / 18 / 18 / 1 | 18, -1 · 19, 3 · 18, 4 · 18, 4 · 19, -5 |
| Coilemur | back | tail | 16 / 16 / 17 / 17 / 15 | -23, -13 · -22, -10 · -22, -12 · -22, -12 · -22, -13 |
| Coilemur | front | left arm | 2 / 2 / 17 / 17 / 3 | -15, 10 · -17, 5 · -18, 4 · -18, 4 · -18, -3 |
| Coilemur | front | right arm | 2 / 2 / 17 / 17 / 2 | 18, 7 · 19, 2 · 18, 4 · 18, 4 · 19, -3 |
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
| Astrabun | side | right arm | 42 / 39 / 39 / 40 / 39 | 29, 6 · 23, 5 · 23, 5 · 22, 5 · 23, 1 |
| Astrabun | front | left arm | 1 / 15 / 15 / 3 / 15 | -16, 11 · -16, 4 · -16, 4 · -13, 5 · -16, 0 |
| Wombolder | side | left arm | 19 / 4 / 20 / 4 / 4 | 24, 2 · 19, 0 · 17, 1 · 19, 0 · 19, -4 |
| Wombolder | side | right arm | 8 / 23 / 6 / 23 / 23 | 15, -1 · 10, -3 · 8, -2 · 10, -3 · 10, -6 |
| Wombolder | back | left arm | 4 / 22 / 4 / 22 / 22 | -18, 4 · -21, 1 · -19, 6 · -21, 1 · -21, -4 |
| Wombolder | back | right arm | 5 / 22 / 5 / 22 / 22 | 22, -2 · 21, 4 · 23, 2 · 21, 4 · 21, 1 |
| Wombolder | front | left arm | 1 / 16 / 1 / 16 / 16 | -18, 11 · -19, 4 · -19, 6 · -19, 4 · -19, 0 |
| Wombolder | front | right arm | 2 / 16 / 3 / 16 / 16 | 20, 8 · 19, 4 · 20, 1 · 19, 4 · 19, 0 |
| Shadopus | side | right arm | 22 / 22 / 22 / 22 / 22 | 13, 8 · 6, 7 · 13, 8 · 8, 7 · 8, 3 |
| Pangrove | side | left arm | 20 / 5 / 5 / 5 / 5 | 23, 0 · 17, -2 · 17, -2 · 17, -2 · 18, -6 |
| Pangrove | side | right arm | 9 / 24 / 24 / 24 / 24 | 15, -1 · 10, -3 · 10, -3 · 10, -3 · 10, -6 |
| Pangrove | back | left arm | 2 / 22 / 22 / 22 / 22 | -16, 5 · -20, 3 · -20, 3 · -20, 3 · -20, -2 |
| Pangrove | back | right arm | 2 / 21 / 21 / 21 / 21 | 21, 0 · 20, 6 · 20, 6 · 20, 6 · 20, 2 |
| Pangrove | front | left arm | 1 / 18 / 18 / 18 / 18 | -16, 12 · -19, 5 · -19, 5 · -19, 5 · -19, 1 |
| Pangrove | front | right arm | 2 / 18 / 18 / 18 / 18 | 19, 8 · 19, 5 · 19, 5 · 19, 5 · 19, 1 |
| Mossloth | side | right arm | 7 / 31 / 31 / 31 / 31 | 14, 2 · 15, 1 · 15, 1 · 15, 1 · 15, -2 |
| Mossloth | back | left arm | 6 / 29 / 29 / 29 / 29 | -20, 10 · -24, 3 · -24, 3 · -24, 3 · -24, -2 |
| Mossloth | back | right arm | 3 / 28 / 28 / 28 / 28 | 25, 6 · 24, 7 · 24, 7 · 24, 7 · 24, 3 |
| Mossloth | front | left arm | 1 / 26 / 26 / 26 / 26 | -20, 9 · -24, 4 · -24, 4 · -24, 4 · -24, 0 |
| Mossloth | front | right arm | 1 / 25 / 25 / 25 / 25 | 25, 2 · 24, 5 · 24, 5 · 24, 5 · 24, 1 |

## Tidefin's blade: which moves draw it, and when

Tidefin wears its fin blade on its back. **All five of its moves draw it**: Tide Needle,
Gill Siphon, River Dash, Tide Double and Riptide Wave.

- **It is part of the pose, not of a wind-up.** The rig moves the blade's one picture from the
  back to the paw while the move's pose plays (`DrawnWeapon` in `animation/drawn-weapon.ts`).
  No effect draws it, and it adds no wait: the hit is timed as before.
- **When:** it leaves the back in the move's first frame, is nearer the paw than the back
  after 45 ms and all the way in it at 90 ms. It stays for the pose (220 ms for Tide Needle,
  360 ms for a skill, 650 ms for Riptide Wave), then goes back in 160 ms.
- **Riptide Wave's 0.35 s wind-up plays the same pose**, so the blade is out during the
  wind-up as well, and stays out through the wave.
- **Where a move should start:** `landmark(at, "tidefin", "blade")` in `fx-bits/landmarks.ts`
  answers with the tip **where the blade is going**, from the first frame on, in every view and
  costume. Read it; don't copy the numbers above.
- **Only Tide Needle reads it now.** Until 47403c0b2 it answered with no number in a real
  match, so the drops left from 24 px in front of the body. They leave from the tip now
  (`tidefin-drops.png`: before, then now to the left and to the right). In the very first frame the
  arm is still coming up, so the tip answers about 20 px lower than a frame later.
- Facing the camera or away, the tip is beside and above the body, not toward the target:
  there Tide Needle still starts 24 px ahead.

What the arms hold: Astrabun's right arm is its mallet's head, which was behind it from
the side and is now in front. Tidefin's right arm is its paw now; today's ends in the blade, which
is compared with the blade's tip. Coilemur's tail curls over, and its spark hangs in the curl, about 7 px in and 20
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
- **Voltkit's paws**: `landmark(at, "voltkit", "pawL" | "pawR")`. A beam up or down the court
  now stays in the right paw; it used to swap paws as the arms swayed.
- **Tidefin's blade**: see above. The old point (`armR`, 151, 92) is on its paw's arm, not on the blade.
- **Tidefin's gills** (`ears`, 48 and 152, 84): `ears` still answers, but from the
  front and the back the 2.0 gills are drawn on `earFar`, behind the head, and
  their tips are nearer it (about x 30 and 170 for the middle pair).

## One shared set of points

`LANDMARKS` in `apps/client/src/fx-bits/landmarks.ts`: one table for all moves, read with
`landmark(at, champion, name)`. A new pose takes its moves along. Tell us the names you miss.

In `cast-points.png` a dot over a head or a body marks a limb hidden behind it.

These are the bare champions, with their own mallet, blade and lantern. The costumes whose prop
ends more than 6 px from these points are in [props.md](props.md) (measured on 23 Dec, before the
new shoulders; its six Tidefin rows no longer apply: the landmark answers for each costume).
