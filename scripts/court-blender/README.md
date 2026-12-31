# A duel court modelled in Blender

A trial with one court, Sandstorm Canyon (owner, 31 Dec: "thử 1 sân đi").
The court is modelled in Blender by script, lit by the game's own sun, seen
by the game's own camera, painted over with the story's pen and brush, and
shipped as pictures. Nothing here is 3D in the game. The court in the live
list (`apps/client/src/courts/index.ts`) is unchanged: the pictures below
show the new one only when a test asks for it (`look/trial-art.ts`).

## What the model must fit

Measured before anything was drawn; `plan.mts` reads the numbers from the
game's code, so nobody types them again.

| What               | In the game                                                                                                                         | In Blender (100 px = 1 unit)                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| View               | no vanishing point; a ground circle r wide is 0.65 r tall; a point z px up is drawn z px up                                         | an orthographic camera looking down by asin(0.65) = 40.5°; heights show at 0.76                                                              |
| Light              | shadow of a point z px up falls 0.42 z right and 0.08 z down; fighters' own shadows are soft ovals under their feet                 | one sun along (0.32, −0.09, −1); a second, shadowless light is the canyon's own glow on the shaded side                                      |
| The court          | 1600 × 900; the stands 96 px above it, the far side 192 more, the apron 96 px below, the surround 800 px out on the sides and front | one world of 32 × 32 units, every picture a window of it, so they meet without a seam                                                        |
| Solid cover        | two pillars 80 × 100 at (480, 380) and (1040, 420); two rocks 70 × 60 at (700, 110) and (830, 730)                                  | each piece runs from its footprint's front edge on the ground to its back edge, where its top is drawn: what is seen is what stops a fighter |
| What moves         | two bands of wind 760 × 90 at y 200 and 610 (live dust over the floor), orbs, spawns                                                | paler, rippled sand exactly on the bands, its crests across the wind; nothing under spawns and orbs                                          |
| What is on top     | floor, stands and apron under everyone; cover sorts with the fighters by its front edge; nothing else covers a fighter              | the cover is rendered apart, the sand cut out of it; in the floor's picture it only throws its shadow                                        |
| How sharp          | the floor is baked at 1–2 pixels per world px, the far side at 1, the surround at half                                              | rendered at 2, 1 and a half                                                                                                                  |
| How light and calm | the middle of today's floor averages rgb(179, 137, 104)                                                                             | the same, so fighters, bars and marks tuned to it still read                                                                                 |

No duel court's cover breaks today: only the pillars of Cragmuff's raid
crumble, and Shifting Ruins' block sinks and rises. `--state cracked` and
`--state crumbled` render the new cover broken, for a court that needs it.

## How it is made

```bash
P=<python with bpy, numpy, scipy, opencv-python-headless, pillow>
npx tsx scripts/court-blender/plan.mts sandstorm-canyon > $W/plan.json
for what in court beyond world block-0 block-1 block-2 block-3; do
  $P scripts/court-blender/render.py $W --what $what   # beyond: --scale 1, world: --scale 0.5
  $P scripts/court-blender/paint_court.py $W $what
done
$P scripts/court-blender/ship.py $W apps/client/src/courts/painted/sandstorm-canyon
```

A look at one place takes seconds: `--window x0,x1,y0,y1 --samples 16`. The
whole court at 2 needs more memory than this container has in one go: run it
twice, `--only light` and `--only passes`, and nothing beside it.

| File                     | Its job                                                         | For which court |
| ------------------------ | --------------------------------------------------------------- | --------------- |
| `plan.mts`               | the layout, read from the game                                  | any             |
| `lens.py`                | the battle's camera and sun                                     | any             |
| `render.py`              | which picture, its window, its passes                           | any             |
| `paint_court.py`         | light, air, pen and paper, hung on the world                    | any             |
| `ship.py`                | the pictures the game loads, and `frame.json`                   | any             |
| `rock.py`, `cliffs.py`   | banded rock: turned pieces, walls, cracks, rubble               | rocky ones      |
| `sand.py`                | the floor: calm middle, bands, ripples, dried mud               | sandy ones      |
| `cover.py`, `scenery.py` | this court's cover and surroundings                             | this one        |
| `look/`                  | pictures and numbers, today's and new, of the same seeded fight | any             |

In the game, `courts/painted/court-pictures.ts` loads a court's pictures
behind the loading screen and draws the usual pieces from them (floor,
stands, apron, far side, surround, cover). The arena's textures keep their
size and number, so a fight costs the same to draw; the pictures themselves
are let go once the court stands.

## Numbers

Side by side: `docs/courts-look/blender-trial/`. The cracked and crumbled
cover there is a demo: no duel court breaks its cover today.

The same seeded fight of six at 844 × 390, measured in the cloud container
(`look/numbers.spec.ts`, `look/numbers.jsonl`). **No real phone was
measured.** Measured just before the wind bands and the court's edge were
made plainer, a change inside the same pictures.

|                                                   | Today               | New             |
| ------------------------------------------------- | ------------------- | --------------- |
| Draws a frame, High / Low                         | 95 / 93             | 95 / 93         |
| Triangles, High / Low                             | 15,610 / 13,160     | 15,590 / 13,150 |
| Screens filled, High / Low                        | 2.38 / 2.29         | 2.38 / 2.29     |
| Frame, High / Medium / Low (ms, mean of two runs) | 60 / 58 / 26        | 58 / 56 / 25    |
| Ground's textures in a fight, High / Low          | 34.9 / 18.2 MB      | the same        |
| Ground stands (three runs)                        | 1.1 to 1.2 s        | 0.5 to 0.6 s    |
| Ground stands, CPU slowed 4x                      | 4.2 to 5.0 s        | 1.3 to 1.4 s    |
| Pictures to download                              | none, drawn by code | 0.65 MB         |
| Pictures decoded while it loads, then let go      | none                | 35 MB           |

The download comes on top of the loading time, and these pictures are not in
the service worker's precache. The loading screen lets go after 4 s with no
progress (`GROUND_STALL_MS`), so on a slow network pictures still coming must
count as progress, or be fetched ahead.

Not done: a clip of a match, and `match-nothing-loads` on the new court.
