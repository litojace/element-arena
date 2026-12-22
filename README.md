# Story chapter 6: pictures to approve

Data only, never merged. Taken from the game's own comic reader in the
visual harness, on `claude/story-chapter-6`. The header still says chapter
1: the picture stands in its comic until chapter 6's panels exist. "You"
stands there only to show scale.

- `peaks/peaks-wide-se.png`: 667×375
- `peaks/peaks-wide-p844.png`: 844×390
- `peaks/peaks-wide-island.png`: 852×393 with the Dynamic Island insets
- `peaks/peaks-wide-desk.png`: 1440×900
- `peaks/peaks-zoom-3x.png`: six crops of the desktop picture, 3×, nearest

Hearthhollow, each at the same four sizes (`-se`, `-p844`, `-island`,
`-desk`):

- `hearthhollow/cold-*`: the square, every hearth cold
- `hearthhollow/hearth-*`: the first hearth lit (panel 8)
- `hearthhollow/festival-*`: the festival, by night (panels 17 and 18)
- `hearthhollow/kitchen-*`: Auntie Ladle's soup kitchen (panel 2)
- `hearthhollow/woodpile-*`: the woodpile by the first house (panel 4)
- `hearthhollow/grove-*`: the Chestnut Grove (panel 8a)
- `hearthhollow/zoom-3x.png`: twelve crops of the painted pictures, 3×,
  nearest: the first hearth, a cold window and door, the lanterns on their
  cord, a smoking chimney, the cauldron, a teapot, the kitchen door, the
  woodpile, the axe, a trunk's foot, the fallen leaves, a bough's edge

`peaks/peaks-wide-*` were retaken: softer mortar, chimneys through the roof.

## All of chapter 6's places (code at 3fa133e on claude/story-chapter-6)

Taken in the game's own comic reader, with stand-in casts: the frame says
"Chapter 1" because the panels borrow its comic until chapter 6's are written.
Start with `all-places-667x375.webp`; `zoom-3x-places.png` holds the 3x crops.
Each file is `<place>-<size>`: se 667x375, p844 844x390, island 852x393, desk.

| Folder | Pictures | Panels |
| --- | --- | --- |
| canyon | canyon, canyon-rock | 5, 5a, 6 |
| steps | ring, stair | 9, 10 |
| terrace | terrace (cold), alight, edge | 11-16 |
| wish-wall | wall-night, wall-dawn | 7, 7a |
| hearthhollow | chimneys; storm, storm-gold, storm-blue; the six retaken | 2-4, 8, 17, 18 |
| peaks | wide, retaken | 1 |

Changed since the first set: the festival poles carry a hoop, not a crossbar
(bare, they read as grave crosses); lanterns are shaded smoothly; braziers
hold broken charcoal, not balls.

## Later sheets

- `phase-camera/phones-es-es-vi-gale-tall.png`: "A Place to Land" after the
  camera fix: 667×375 and 844×390 in Spanish, 852×393 in Vietnamese; left the
  gust at 0:08 (you blown out of your ring), right the columns at 0:17.
- `phase-camera/ipads-vi-with-1563-controls.png`: the same two moments with
  #1563's bigger controls merged in a throwaway checkout: 1133×744, 1180×820
  and 1366×1024, Vietnamese.
- `once-over/braziers-rings-embers-2x-zoomed.png`: the stage's objects at the
  game's own 2x, enlarged with nearest-neighbor. Row 1: top brazier unlit, the
  same bowl closer, two ember marks. Row 2: a gust on your ring, a column with
  ember marks, the column's upper part. Row 3: a ring won, you in your ring.
- `fixes/`, `phase/`, `balance/`: the earlier rounds of fixes, the phase's
  first frames, and the raw balance runs.
- `callout/`: the line under the boss bar on all seven raid courts, main on the
  left, `claude/raid-callout-contrast` on the right, 3x: 667×375 Vietnamese
  and 852×393 (island) Spanish.
- `braziers/`: Lumiwick's braziers in the real raid, main, A (forged bowl) and
  B (fire basket), from `claude/lumiwick-braziers`: five states on a phone at
  4x and on a desktop at 2x, the whole phone screens, the rim at 6x being lit
  and lit (A above, B below), and the Ember Rain, main above, new below.
- `braziers/final-forged-bowl-four-screens`: the chosen look (A), six states at
  667×375, 844×390, 852×393 and 1440×900. `braziers/ember-rain-every-0.1s-*`:
  today over new, from warned to burning, the target standing still.
  `braziers/ember-landed-zoomed`: the broken stone and the flames' round feet.
- `callout/rim-before-now-667x375-vi-3x`: the callout's thinner rim.
- `once-over/brazier-behind-you-844x390-6x`: "A Place to Land", you in front of
  your brazier and in the middle of your ring, bowl and fire behind you.
- `comics/`: chapter 6's bubble pages in account 2's bubble prototype (look A,
  Spanish, 667×375), a check that they have the room; not the real build. The
  second sheet: the two pages moved for it, A left, today's boxes right. The
  first sheet was taken before those two moved.
- `comics/fixes-1/`: the five pages changed after the first review, each at rest
  (6 s after it opens), at 667×375 (vi, es), 844×390 (es), 852×393 (vi) and
  1440×900 (es), from `2ae15cd95`; and the woodpile's first moment, Pyranda
  with her back to us.
- `comics/real/`: chapter 6's comics in the game (`claude/story-chapter-6`),
  every page in story order: 667×375 and 852×393 (island) in Vietnamese,
  844×390 (island) and 1440×900 in Spanish, with today's bubbles (account 2's
  manga bubbles aren't in it yet). `ch6-zoomed-4x-852x393-vi`: the small marks,
  nearest-neighbor. "In the dark" is black by the script (panel 17a).
