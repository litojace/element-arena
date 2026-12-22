# Demo: Terradon, Sunbara and Glacelle redesigned

A demo to look at. Nothing here is in the game, there is no pull request, and
this branch is never merged. Code: branch `claude/demo-champion-redesign`.
Every picture is drawn by the game's own renderer; the court pictures and the
clips are the game itself running.

## The pictures

| File                                                 | What it shows                                                                |
| ---------------------------------------------------- | ---------------------------------------------------------------------------- |
| `02-compare-terradon.png`, `-sunbara`, `-glacelle`   | Today above, new below: front, side, back; then every expression             |
| `03-court.png`                                       | Today and new at battle size on a real court: idle, walk, attack, ultimate   |
| `clip-terradon.mp4`, `clip-sunbara`, `clip-glacelle` | Today beside new, moving: idle, walk four ways, basic attack, ultimate       |
| `04-lineup.png`                                      | The new three among the other fifteen, and today's roster below              |
| `05-silhouettes.png`                                 | All eighteen in solid black, front and side                                  |
| `01-directions.png`                                  | The sketches: three directions each, with the chosen one marked              |
| `06-skins-*.png`                                     | Six of today's skins on each new body, unchanged: what holds and what breaks |
| `07-all-skins-*.png`                                 | All 28 skins of each on the new body                                         |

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
  | Glacelle | 39    | 62  |

  Terradon and Sunbara stay inside the circle. **Glacelle's fin tips reach
  about 7 past it on each side**, so a shot can cross a tip and miss. Tidefin's
  frills are wider still today. Shorter fins would fix it, at some cost to
  the grace.

- Terradon loses its crystal and the mossy stones on its arms. Glacelle loses
  the orange in its ears and fins and its floating frost.
- Glacelle's fins are its arms in the rig, so in the ultimate they swing
  forward and down like arms, and the near one covers the heart for a moment.
  A real version would want its own fin motion.
- The three are drawn with flatter light and more detail than the other
  fifteen, which are glossy balls. They stand together, but side by side the
  newer hand shows.
- Glacelle is paler, so it stands out less on a snowy or white court (not
  tested on one; the film is on the wooden court).

## What adopting it would cost

- **84 skins to check and refit**: 28 each (4 Common, 6 Rare, 7 Epic,
  9 Legendary, 2 Mythical). By eye, on the unchanged skins:
  - Commons and simple recolors mostly work as they are.
  - **Terradon** costs the most. About 15 skins wear something on the head;
    from the back the summit covers about half of it. Back pieces are too
    small or end up under the shell, Mended Mountain's plate stretches over
    the rock, and the snow and grass need a theme for each skin.
  - **Sunbara**: hats fit; most garments and capes need a wider cut, and
    the sunlit fur should go where a hat replaces the sun.
  - **Glacelle**: hats fit. Frostglaze's angel wings both land on one side,
    the tail crosses capes from the back, garments need a longer cut.
- **Battle drawing.** Area of the pictures each fighter is built from, four
  views, measured the same way: Terradon +49%, Sunbara +36%, Glacelle −3%.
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

Sunbara is the safest to adopt: the biggest gain for the least refitting.
Glacelle is the most beautiful of the three, and needs its own fin motion.
Terradon is the boldest and the most expensive to dress.

## What was checked

- With the demo switched off (as it is everywhere but the test harness), all
  42,440 drawings of every champion and skin come out identical to main's.
- The type check and the 14 related unit test files pass. The full test suite
  and CI were not run.
