# The finale's backdrops in Blender: the plan

The Roots, under the Coliseum: warm earth, old wood, one small light on the floor. Made the same way as
[chapter 1](CHAPTER-1.md) to [chapter 3](CHAPTER-3.md). Each picture keeps its
name, size, box and foot lines, so it drops in as it is. Nothing goes into the
game until the owner has seen the finale's sheet and said yes.

Percent (foot) is up from the panel's bottom; across and rows are the
picture's units, 3600 by 900. The eye line is row 432 (`scenery/roots-frame.ts` HALL).

| Place                           | Folder in `scripts/comic-blender/` | What stands where                                                                                                                                                    | State |
| ------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| The hall, now and 100 years ago | `root_hall/`                       | Wall 34; Long Root 600–900/16, its tips to 1155/19, 1240/12, 1180/7.5; nest 2400–2760/9; watering can 2760–2930/15.5; slab 2870–3160/16.5; the light at x 50, up 29. | ready |
| The tunnel's end                | `root_tunnel/`                     | Two trunks, feet at 2023/640 and 2902/652; heap 1188/676; moss 2432/718 with a hollow at 2315 and 2531 for the two old Echoes.                                       | ready |
| The way out of the tunnel       | `root_ridge/`                      | Mouth round 1440, its foot row 760; the Long Root under everyone's feet.                                                                                             | ready |
| Fawnfare's hollow               | `root_hollow/`                     | Two roots, a bank of leaves behind, a heap in front (its own picture), and the one leaf that falls on it.                                                            | ready |

## What stays the painter's, and why

- `roots-above`: it is the last three stages' own court, cut to the frame. A
  modeled one would no longer be the floor the player fights on next.
- `roots-seven-lights`, `roots-far-light`: only light.
- `landing-*`, `roots-ice-rail`, `old-moss-*`: things that
  lie over a place or on somebody.

## What every place shares

- **One hour** (`roots_hours.py`): no sun and no sky. The painted light is soft
  and even; the comic draws the carried light live over it, so nothing painted
  may burn under it (`roots_deep/light.py` lights the floor round the lamp
  alike).
- **`roots_deep/`**: the round wall and what is dug into it, the floor, the
  slabs overhead (`cave.py`), a dug heap (`dug.py`), and what lies in the earth
  (`matter.py`: stones, amber, moss and sand stone in one warm lamp's colors,
  not the trail map's moonlit ones).
- **The roots** (`grain.py`, `bark.py`, `foot.py`, `wood.py`): one grain gives
  each its plates, fissures, cracks, knots and colors, so a dark line always lies
  in a furrow. Fissures fork, join and stop: long smooth folds from top to bottom
  read as hanging cloth. Whoever is close gets finer bark (`near`).
  `planted` ones widen into toes that go into the earth, which is heaped round
  them and dark where it meets the wood; `crowned` ones hold the roof too; moss
  settles on what faces up.
- **Far is cool, dim and soft**: the wall, its arches and the slabs overhead
  melt into a violet dark, and the warm light is on the floor where people
  stand, so the pale Echoes read before the wall. The hall's floor is paler round its
  light (`ROUND_THE_LIGHT`), so the eye goes there first. In the hollow the leaves keep
  their color only in Fawnfare's glow. The hall's haze is a step lighter and warmer
  (`root_hall/air.py`), or the hall comes out darker than the drawn one: compare
  the two pictures' light from x 600 to 3000, what the panels show, before a picture
  goes out.
- **Built things are straight** (`wander=0`, `stone_arch(loose=0)`): the arches,
  the slabs, the planter, the Spire's foot. Roots, bark and earth wander.
- **The light's own shadows are a picture apart** (`roots-shade`,
  `roots-tunnel-shade`): the place is rendered with and without them, and
  `lamplight.py` SHADE keeps the difference as a dark veil, so a panel that
  turns the light down turns them down too.
- **100 years ago** is the same model without the nest, with the fresh heap and
  a new watering can, in an old picture's colors (`ship.py` FADED).
