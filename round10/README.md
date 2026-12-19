# Story comic, round 10 (never merged)

From the game itself (claude/story-comic, commit d78f5be). Only change
since round 9: the "You" label under your fighter.

- **Spanish "TÚ" read "TU".** The live figures' canvas comes after the
  cast in the camera layer, so the fighter, painted live, covered the
  accent on the capital U. The label now sits over that canvas.
- **The label clears the feet.** Its top sits a fixed 8 px under your
  fighter's feet, and it stays at least 4.5% off the panel's foot: the
  KRUMP panel's 1.08 camera zoom pushes the foot about 4% further out. On
  the KRUMP ground your fighter stands a little smaller and higher (height
  34 to 31, bottom 9 to 12), clear of KRUMP!.

Files:

- `you/<lang>-<size>-<road|krump>.webp`: the label and the fighter above
  it, from the game at deviceScaleFactor 2, on the road and on the KRUMP
  ground.
  - es and vi at 667 x 375, 844 x 390, 852 x 393 and 1440 x 900;
  - en, zh-Hans, ja and ko at 667 x 375.
- `you-all-2x.png`: all 24 crops side by side, at 2x.
- `you-label-4x.png`: the label alone at 4x, nearest neighbour, es and vi at
  the four sizes on the KRUMP ground. The accent on TÚ and the dot under
  BẠN are whole, clear of the feet and of the panel's foot.
