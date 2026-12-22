# Demo: Terradon, Sunbara and Glacelle redesigned

A demo to look at. Nothing here is in the game, there is no pull request, and
this branch is never merged. Code: branch `claude/demo-champion-redesign`.
Every picture is drawn by the game's own renderer; the court pictures and the
clips are the game itself running.

This is **round 2**. The first set is kept whole in `round-1/`, and
`00-rounds.png` shows today, round 1 and round 2 together.

## What changed since round 1

- **Terradon**: one narrower mountain, so the head and hat show from the back.
- **Sunbara**: shaggy fur lit by its sun; no sunlight when a skin takes the sun
  off. Garments have a new cut that covers the wider body.
- **Glacelle**: shorter fins (57 wide, was 62) that sweep up and back in the
  ultimate instead of dropping like arms, so the heart stays in view.
  Frostglaze has an angel wing on each side.
- **New**: every skin next to today's, a fresh count, and Glacelle on snow.

## The pictures

| File                   | What it shows                                                              |
| ---------------------- | -------------------------------------------------------------------------- |
| `00-rounds.png`        | Today, round 1 and round 2 of each, front, side and back                   |
| `02-compare-*.png`     | Today above, new below: front, side, back; then every expression           |
| `03-court.png`         | Today and new at battle size on a real court: idle, walk, attack, ultimate |
| `08-glacelle-snow.png` | Glacelle on the snowy court, today and new                                 |
| `clip-*.mp4`           | Today beside new, moving: idle, walk four ways, basic attack, ultimate     |
| `04-lineup.png`        | The new three among the other fifteen, and today's roster below            |
| `05-silhouettes.png`   | All eighteen in solid black, front and side                                |
| `01-directions.png`    | The sketches: three directions each, with the chosen one marked            |
| `06-skins-*.png`       | Six skins of each, today and on the new body                               |
| `07-all-skins-*.png`   | All 28 skins of each, today above and new below                            |
| `round-1/`             | The first set, as it was                                                   |

## The three ideas

- **Terradon carries a mountain.** One snow-capped summit and a low ridge
  stand in the rim of its shell, grass at their foot. The sketch had two
  peaks; in solid black they read as cat ears. The shell is as wide as the
  circle Terradon can be hit in, and the head and hat show from the back.
- **Sunbara is lit by its own sun.** The yuzu is a small sun resting on the
  head. Its light falls on the crown and shoulders in locks of fur and fades
  to warm orange at the feet. The head is a real capybara's: square muzzle,
  small ears set back.
- **Glacelle is one line of ice.** Head, body and tail are one curve, with a
  sea angel's smooth swimming fins, big enough to explain the float, and one
  warm heart inside.

## What is better

- At battle size each is told apart at once. Today Terradon, Sunbara,
  Wombolder and Mossloth are four brown round heads on round bodies.
- The animal reads: a tortoise, a capybara, a sea angel.
- The back is as designed as the front. Today's backs are mostly plain balls.
- Fewer loose parts: the crystals, arm stones and floating frost marks are gone.

## What is worse or lost

- **Terradon in black from the front is a mountain with a round shoulder.**
  The tortoise's head is easy to read in black only from the side. In color
  it is clear from every side.
- **All three are wider on court.** Measured from the front in the film, in
  court units, where the circle a fighter can be hit in is 48 wide:

  | Champion | Today | New |
  | -------- | ----- | --- |
  | Terradon | 34    | 47  |
  | Sunbara  | 35    | 42  |
  | Glacelle | 39    | 57  |

  Terradon and Sunbara stay inside the circle. **Glacelle's fin tips still
  reach about 4 to 5 past it on each side**, so a shot can cross a tip and
  miss. Tidefin's frills are wider still today.

- Terradon loses its crystal and the mossy stones on its arms. Glacelle loses
  the orange in its ears and fins and its floating frost.
- The three are drawn with flatter light and more detail than the other
  fifteen, which are glossy balls. They stand together, but side by side the
  newer hand shows.
- **Glacelle is paler, so it stands out less on snow** (`08-glacelle-snow.png`).
  The outline, eyes and heart keep it readable from the front and side; from
  the back it is close to the snow's color. Today's deeper blue stands out more.

## What adopting it would cost

- **84 skins to check and refit**: 28 each (4 Common, 6 Rare, 7 Epic,
  9 Legendary, 2 Mythical). Counted by eye, each new picture enlarged:

  | Champion | Need work | Hold | What breaks                                                                                                                                   |
  | -------- | --------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------- |
  | Terradon | 19        | 9    | From the back the summit covers part of the headwear (16); Mended Mountain's plate stretches (1); a collar and a scarf float on the shell (2) |
  | Sunbara  | 10        | 18   | Odd muzzle color (5); murky sun rays (2); a back piece too narrow (2); empty sleeves (1)                                                      |
  | Glacelle | 7         | 21   | From the back the tail crosses a coat, cape, pack or veil (6); empty sleeves (1)                                                              |

  "Hold" means nothing is broken, not that it is finished. Smaller things on
  many skins: Sunbara's paws cover the front of its garments, Glacelle's fins
  lose the color a skin gave them, and Terradon's snow and grass ignore the
  skin's theme.

- **Battle drawing.** Area of the pictures each fighter is built from, four
  views, measured the same way: Terradon +49%, Sunbara +36%, Glacelle −9%.
  Today Terradon and Sunbara are among the lighter champions; by that growth
  Terradon would end up about level with today's heaviest (Lumoth). The drawings behind
  them are 3 to 4 times longer, which costs loading, not the fight. The demo
  draws each part on a full-size canvas, so its own frame rate says nothing;
  a real version needs its crops measured (`rig-bounds`). **Not tested on a
  real phone, and the battle budgets were not run.**
- **Pictures to redo**: the champion portraits, loading and welcome art, the
  story comic, the README, the website, the Instagram and store pictures that
  show any of the three.
- **Players who own these skins** bought them for how they look now. That is
  the owner's call, not an art question.

## My view

Sunbara is the safest to adopt: the biggest gain, with small fixes to its skins.
Glacelle is the most beautiful of the three and now has the fewest broken
skins; it needs a little more color to stand out on snow.
Terradon is the boldest and the most expensive to dress.

## What was checked

- With the demo switched off (as it is everywhere but the test harness), all
  42,440 drawings of every champion and skin come out identical to main's at
  the point this branch started.
- The type check passes, and so do the 156 unit test files that touch the art,
  the rig or the skins (3,044 tests).
- Not run: the full test suite, the visual suite, the battle budgets, CI, and
  a real phone.
