# Champions 2.0: working notes

Where the work stands, for whoever picks it up. Rules:
[champion-style-2-0.md](champion-style-2-0.md).

- **Now:** sketches only, front, side and back, for one approval sheet. No skins,
  no animation, no PR, nothing on main. Every push carries `[skip ci]`.
- Branches: `claude/champions-2-0` (code), `claude/champions-2-0-pictures`.
- Order: style sheet; Voltkit, Cindrake, Wombolder beside the first three, sent to
  the lead for a correction; then the other twelve; then the sheet of all 18.

## The cast, by outline

The outline is planned for all 18 together, so no two can be swapped. Ideas after
the first six are a starting point, to be tried against others.

| Champion  | Animal       | One idea                                           | Outline in one phrase            |
| --------- | ------------ | -------------------------------------------------- | -------------------------------- |
| Terradon  | tortoise     | Carries a mountain                                 | A peak over a wide rim           |
| Sunbara   | capybara     | Lit by its own sun                                 | A shaggy loaf with a sun on it   |
| Glacelle  | sea angel    | One line of ice with a warm heart                  | An S with two fins               |
| Voltkit   | sugar glider | A kite with a storm in it                          | A square kite with round ears    |
| Cindrake  | magma newt   | A banked ember: dark crust, fire in the cracks     | A wide flat head under one flame |
| Wombolder | wombat       | The door of its own burrow                         | A low square block               |
| Tidefin   | axolotl      | A river runs over it, crown to tail                | Gills swept up, tail like a wave |
| Auralynx  | lynx         | A monk at rest, its fists the only stones          | Tufts, wide ruff, two big paws   |
| Lumoth    | moth         | A lampshade of wings with the light inside         | A bell with feathered antennae   |
| Mystowl   | owl          | An eclipse that looks back                         | A disk with a crown of plumes    |
| Duskveil  | wisp         | The lantern is the only thing that is really there | A crooked hood, two eyes in it   |
| Coilemur  | ring-tail    | Its tail is the magnet                             | A horseshoe standing over it     |
| Pyranda   | red panda    | Hides in its own tail                              | A small face in a big brush      |
| Halcyra   | kingfisher   | An arrow that grew wings                           | One long point                   |
| Astrabun  | rabbit       | Its ears are the crescent moon                     | A crescent on a round body       |
| Shadopus  | octopus      | A drop of ink that has not landed                  | A drop with a curl of legs       |
| Pangrove  | pangolin     | A bud that can close                               | Overlapping leaves, a long nose  |
| Mossloth  | sloth        | A garden that forgot to move                       | Long arms under a mossy hood     |

## State

- Drawn: Voltkit, Cindrake, Wombolder (new); Terradon, Sunbara, Glacelle (from the
  demo; Glacelle is deeper in color and its fins now stay inside the hit circle).
- Next: the lead's correction on these six, then the other twelve.
- 48 game units are 140 art units (0.343 each, checked against five widths taken
  from film frames). Today's heaviest champion is Lumoth, 144,851 art units².

| Champion  | Width, units | Area, art units² (today) |
| --------- | ------------ | ------------------------ |
| Voltkit   | 47           | 147,188 (126,082)        |
| Cindrake  | 48           | 123,071 (131,845)        |
| Terradon  | 47           | 139,368 (93,755)         |
| Glacelle  | 47           | 95,733 (106,796)         |
| Sunbara   | 41           | 121,415 (89,600)         |
| Wombolder | 47           | 124,564 (103,954)        |

## Learned on the first six

- A mark belongs to one champion: three gills are Tidefin's, tall ears Astrabun's.
- Color a dark material from the palette's `dark`, never `accent`: some skins have
  a bright accent (Cindrake's crust turned orange on four).
- A tail seen from behind grows out of the back: `tailOf` with a root color.
- Wombolder's eye style already draws its brows.

## The story comic

What the story needs of each body, and the panels to look at again:
[champions-2-0-comic.md](champions-2-0-comic.md). Read a champion's row before drawing it.

## Tools

In `scripts/champion-redesign/`: `rough-sheet.ts` (directions), `look.ts` (one, large),
`cast-sheet.ts` (all, and in black), `all-skins.ts`, `width.ts`, `cost.ts`,
`comic-poses.ts` (the comic's poses, and the room left in its cell).
