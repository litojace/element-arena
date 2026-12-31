# The front door: the airship's deck

The title and the sign-in screens stand on the champions' airship, over the
clouds at dawn (owner, 29 Dec 2026: replace the whole screen rather than redraw
the old pictures). It replaced Poster's gold rays, the ink slab and four
cutouts made in ChatGPT.

The owner's rules for it (29 Dec):

- **Nobody aboard moves.** Only the ship, the sky and what hangs from her do
  (a crew that walked and traded places by itself was tried and dropped).
- **Everyone is at a part of the ship, busy with a job of their own,** in
  clothes that fit: the Sky Pirates set.
- **Nobody stands and stares at the player** ("ko thấy sợ sợ"): seen from the
  side, or from the front with eyes shut.
- **The face goes with the job, and it is a little funny.**

| What                                        | Where                                    |
| ------------------------------------------- | ---------------------------------------- |
| Who does what, from far to near             | `apps/client/src/welcome-deck/crew.ts`   |
| A champion in a pose, as one picture        | `apps/client/src/welcome-deck/figure.ts` |
| Its tool; sweat, hearts, a sleeper's bubble | `tools.ts`, `marks.ts` there             |
| Where each part of the ship is              | `apps/client/src/welcome-deck/layout.ts` |
| How the ship is modeled, lit and painted    | `scripts/welcome-blender/`               |
| The scene on the page, kept between draws   | `apps/client/src/welcome-deck/deck.ts`   |
| Sizes and every motion                      | `themes/poster/welcome-deck.css`         |
| The name, "Tap to start", MENU, the form    | `themes/poster/onboarding.css`           |

## Who does what

| Champion | Job                                           | Face                          |
| -------- | --------------------------------------------- | ----------------------------- |
| Terradon | sounds the trumpet, right behind Tidefin      | blissful                      |
| Tidefin  | steers, and puts up with the trumpet          | deadpan                       |
| Voltkit  | watched two compasses spin                    | dizzy                         |
| Pyranda  | tasted the soup: too much chili               | breathing fire                |
| Mystowl  | lost over the chart                           | puzzled, thoughts in a tangle |
| Halcyra  | on the back rail, facing front, in the wind   | laughing                      |
| Lumoth   | lookout in the crow's nest, afraid of heights | eyes squeezed shut, sweating  |
| Mossloth | naps in the hammock, by the bell              | asleep, bubble                |
| Shadopus | in the treasure chest, in love with a gem     | charmed                       |
| Astrabun | rings the bell                                | gleeful                       |

## Changing it

- **Places** are in deck units: 844 x 390 of them fit between the notches, x
  from the middle, up from the bottom. A screen held upright shows the steering
  side.
- **The ship** is made once by a script, never in the game (below). After
  changing `scripts/welcome-blender/`, a kit script it uses, `layout.ts` or
  where somebody stands, run
  `PYTHON=<venv>/bin/python npx tsx scripts/welcome-blender/make.mts` (its
  header says what it needs) and commit `painted/`; a unit test fails when they
  are out of date. `PICTURES=wheel,nest` makes some alone, to look at.
- `sky.webp` and `clouds.webp` are copies of the story's `heights-dawn` and
  `vale-clouds` (`story/comic/scenery/painted/`), because a build without the
  story leaves its files out. After repainting one there, copy it here.
- **The champions** are the game's own drawing (`creatureSvgRenderer`), posed:
  an arm turns about its shoulder and never stretches. A redrawn champion shows
  here by itself. No words in a picture.
- **The form:** `signIn: "never"` leaves out whoever it would cover, `"roomy"`
  only on phones.

## Modeled in Blender

The ship is chapter 4's airship (owner, 31 Dec 2026): the same balloon, rail,
planks, materials, pen and morning, from the comic's kit
(`scripts/comic-blender/`), so the front door and the story are one ship.

- **`aboard/`** has a module for each part: `hull`, `rigging`, `balloon`,
  `stations` (galley, chart table, bell), `wheel`, `compass`, `treasure`,
  `pennant`. `pictures.py` says how finely each is kept.
- **One camera, one sun.** Every picture is its own window of the same view, so
  the parts meet on the page. The sun is low, on the right and behind the ship:
  shade falls toward us and to the left.
- **Shade under everybody.** `contact.py` darkens the boards where a thing
  stands, and `aboard/crew.py` holds stand-ins, unseen, that lay the long shades
  of whoever stands on every screen. Their shade at the feet is CSS
  (`has-shade`).
- **`measure.py`** turns deck units into the kit's. A round thing (the wheel,
  the compass) is built `facing_us`, or it leans.

## What moves

The ship rides the air, the sky and clouds drift, the lantern sways, the pennant
flies and the soup steams: transform and opacity only, of pictures the
browser paints once. The pennant's wave is real cloth, painted as a row of 36
frames by `aboard/pennant.py` (owner, 29 Dec: "cho cây cờ bay thật luôn"), not a
stretched picture. Reduce motion and Low graphics show the whole scene, still.

The loading curtain waits for the scene's pictures (at most 4 s,
`PATIENCE_MS`), so the title never appears in pieces. Past that, or on the way
from the title to the form, the words and buttons show at once and the whole
scene fades in behind.

Tests: `tests/unit/welcome-deck.test.ts`, `tests/visual/welcome-deck.spec.ts`.
