# The front door: the airship's deck

The title and the sign-in screens stand on the champions' airship, over the
clouds at dawn (owner, 29 Dec 2026: replace the whole screen rather than redraw
the old pictures; picked from two mocks, "ok chọn tàu bay, nhưng có làm
animation gì luôn ko"). It replaced Poster's gold rays, the ink slab and four
cutouts made in ChatGPT.

| What                                      | Where                                    |
| ----------------------------------------- | ---------------------------------------- |
| Who stands where, on each screen          | `apps/client/src/welcome-deck/crew.ts`   |
| A champion as a few pictures that move    | `apps/client/src/welcome-deck/figure.ts` |
| The scene on the page, kept between draws | `apps/client/src/welcome-deck/deck.ts`   |
| Places, sizes and every motion            | `themes/poster/welcome-deck.css`         |
| The name, "Tap to start", MENU, the form  | `themes/poster/onboarding.css`           |

## The pictures

- `sky.webp`, `clouds.webp` and `deck.webp` are copies of the story's
  `heights-dawn`, `vale-clouds` and `heights-deck`
  (`story/comic/scenery/painted/`), painted by our own scripts
  ([scenery-style.md](scenery-style.md)). They are copies because a build
  without the story leaves the story's files out. After repainting one there,
  copy it here.
- The champions are the game's own drawing (`creatureSvgRenderer`), split into
  body, head, eyes, lids, raised arms and what hangs round the neck. A
  redrawn champion shows here by itself. No picture file to make again, and no
  words in a picture.

## Places

A place is in deck units: 844 x 390 of them fit between the notches. Two rows,
each on one line; the back row is higher up and smaller by what
`crew.ts` says of its depth. Halcyra perches on the back rail, facing us
(owner, 29 Dec: "Halcyra cho bám trên thanh lan can tàu"): the rail's top bar
is at 439 of the picture's 720 px. The sign-in screens keep two champions at
each edge, clear of the form. A screen held upright shows only those with an
`upright` place, on the boards right of the coil of rope.

## What moves

On the title: the sky and clouds drift, the ship rides the air, everyone
breathes and nods out of step, some blink or wave, Lumoth hovers, Halcyra looks
about. Beside a form only the crew moves. One rule in the stylesheet loops them
all, moving transform and opacity of pictures the browser paints once. Reduce
motion and Low graphics show the whole scene, still.

The loading curtain waits for the scene's pictures (at most 4 s,
`PATIENCE_MS`), so the title never appears in pieces.

Tests: `tests/unit/welcome-deck.test.ts`, `tests/visual/welcome-deck.spec.ts`.
