# The title and sign-up pictures

Four cutouts on nothing, in `apps/client/public/assets/welcome`, shown on
Poster's gold rays (`themes/poster/onboarding.css`):

| Picture                        | Size       | What it has to touch                                            |
| ------------------------------ | ---------- | --------------------------------------------------------------- |
| `title-plaza-mischief.webp`    | 1200 x 800 | Nothing: the title centers it                                   |
| `signup-voltkit-flight.webp`   | 560 x 560  | The form's left edge at 83.5% across: two paws and a foot       |
| `signup-terradon-nap.webp`     | 600 x 400  | The ground at 95.5% down; left of 82% across, where the form is |
| `signup-friends-reaction.webp` | 560 x 700  | The ground at 91% down                                          |

They are drawn from the game's own champions (owner, 29 Dec 2026: no more
pictures from ChatGPT outside the loading screens), so a redrawn champion
reaches them by running the scripts again. No words are drawn in them: the
"z z Z" over Terradon is the stylesheet's.

## Making them again

```bash
python3 scripts/welcome-art/wall.py <work folder>          # the title's stone wall, in Blender (bpy)
npx tsx scripts/welcome-art/plates.ts title <work folder>  # or voltkit, terradon, friends
python3 scripts/welcome-art/paint.py title <work folder> apps/client/public/assets/welcome/title-plaza-mischief.webp
```

About a minute in all. `<work folder>` is outside the repo. The Python side
needs `bpy`, `numpy`, `opencv-python-headless` and `pillow`.

## How it is built

- `scenes/*.ts`: one picture each, as a stack of plates from far to near. The
  comment at its top says who stands where and in which order.
- `rig.ts`: one part of a champion as the game draws it
  (`creatureSvgRenderer`), turned round the joint the rig turns it round.
- `poses.ts`, `shell.ts`: what no view of the game's shows, drawn in the
  champion's own colors: Shadopus's bent arms, Terradon's paws and the front of
  its shell.
- `props.ts`, `marks.ts`: the grass, flags and posts; the badges, bubbles and
  lightning.
- `paint.py`: lights each plate from the upper left, lets it shade the plates
  behind it, and gives each figure one bold outer line.

A pose that swaps a mouth or drops a mark stops with "The champion's drawing no
longer has …" when that champion is redrawn: look at the new drawing, then
change the pattern in the scene.

After a change, look at each picture at 3x and in the real screens at 667 x
375, 844 x 390, 852 x 393 and desktop. `tests/visual/welcome-art.spec.ts`
measures what each one touches and where the page puts it.
