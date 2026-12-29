# The front door: the airship's deck

The title and the sign-in screens stand on the champions' airship, over the
clouds at dawn (owner, 29 Dec 2026: replace the whole screen rather than redraw
the old pictures; picked from two mocks, "ok chọn tàu bay, nhưng có làm
animation gì luôn ko"). It replaced Poster's gold rays, the ink slab and four
cutouts made in ChatGPT.

| What                                      | Where                                    |
| ----------------------------------------- | ---------------------------------------- |
| Who stands where, on each screen          | `apps/client/src/welcome-deck/crew.ts`   |
| What one of them can do: hop, lean, walk  | `apps/client/src/welcome-deck/agent.ts`  |
| What they choose to do together           | `apps/client/src/welcome-deck/brain.ts`  |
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
  body, head, eyes, laughing eyes, raised arms and what hangs round the neck,
  and one picture from the side to walk and talk. A
  redrawn champion shows here by itself. No picture file to make again, and no
  words in a picture.

## Places

A place is in deck units: 844 x 390 of them fit between the notches. Two rows,
each on one line; the back row is higher up and smaller by what
`crew.ts` says of its depth. Halcyra perches on the back rail, facing us
(owner, 29 Dec: "Halcyra cho bám trên thanh lan can tàu"): the rail's top bar
is at 439 of the picture's 720 px. The sign-in screens keep two champions at
each edge, clear of the form. The front row leaves gaps the back row looks through, so
no face is hidden while they stand. A screen held upright shows only those with an
`upright` place, on the boards right of the coil of rope.

## What moves

On the title the sky and clouds drift and the ship rides the air. Everyone
breathes, nods and blinks out of step, and Lumoth hovers. Beside a form the sky
and the ship stand still.

On top of that the crew welcomes the player by itself (owner, 29 Dec: "cho tụi
nó tương tác hành động di chuyển với nhau theo chủ đề chào đón người chơi vô
game"). `brain.ts` is a few rules on the player's phone, no service: about once
a second it looks at who is free and near whom, and starts one act.

| Act       | Who                      | What                                             |
| --------- | ------------------------ | ------------------------------------------------ |
| welcome   | everyone                 | opens the screen, then every 14 acts: jump, wave |
| hello     | one                      | laughs, waves, two jumps                         |
| your turn | one behind, one in front | walk round each other and trade places           |
| chat      | two neighbors            | turn to each other, lean in, laugh               |
| cheer     | two neighbors            | jump and wave together                           |
| fly past  | Lumoth                   | glides behind the name to its other side         |

"Your turn" always takes whoever has been behind the longest, so everybody gets
to the front. To add an act, add it to `ACTS`: who is cast, and the moves they
make. Mossloth, Shadopus, Mystowl and Halcyra greet without raising their arms
(no `waves` in `crew.ts`): theirs would cover their faces.

It all moves transform and opacity of pictures the browser paints once. Reduce
motion and Low graphics show the whole scene, still; an open dialog or a hidden
page sends everyone back to standing.

The loading curtain waits for the scene's pictures (at most 4 s,
`PATIENCE_MS`), so the title never appears in pieces. Past that, or on the way from the title to
the form, the words and buttons show at once and the whole scene fades in behind.

Tests: `tests/unit/welcome-deck.test.ts`, `tests/visual/welcome-deck.spec.ts`.
