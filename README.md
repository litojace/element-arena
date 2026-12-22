# Chapter 5 for approval: backdrops and sounds

Data only: this branch is never merged. The work is on
`claude/story-chapter-5` (backdrops, words) and
`claude/story-chapter-5-sounds`.

## Backdrops

`backdrops/`: every backdrop key in the game's own comic reader, at
667 x 375 in English and Vietnamese (2x) and at 1440 x 900. The figures and
their places are stand-ins: the panels, Prismell and the poses come with the
panels' PR. The lantern, the gray band and the dusk's lamps are shown after
they fade in. `zoom-3x/`: small marks at 3x, nearest neighbor, from the 667
shots.

## Sounds

`sounds/chapter-5-sounds.mp3`: each at its level in the game against the
others, 0.7 s apart, in story order. "Shared" ones are other chapters'.
Cut by measurement (spectrogram, level): nobody has listened to them yet.

```
  0.0 s  story-shimmer  (panel 1)
  2.9 s  story-fountain  (panel 1, shared)
  6.3 s  story-shutters  (panel 2)
  7.9 s  story-steps-away  (panel 2)
 10.2 s  story-creak  (panel 3, shared)
 12.5 s  story-flutter  (panel 4)
 14.1 s  story-glass-tink  (panel 4)
 15.1 s  story-frog  (panel 6)
 17.3 s  story-sigh  (panel 6)
 19.2 s  story-glass-chime  (panel 7)
 20.8 s  story-flap  (panel 8)
 22.1 s  story-crowd-gasp  (panel 8)
 24.7 s  story-sizzle  (panel 9)
 26.8 s  story-squeak  (panel 10)
 27.9 s  story-drip  (panel 10, shared)
 28.8 s  story-shell-hum  (panel 11)
 30.1 s  story-glass-rise  (panel 11)
 32.2 s  story-breath-out  (panel 12)
 35.2 s  story-shell-scrape  (panel 13-14)
 36.7 s  story-polish  (panel 15)
 39.5 s  story-keeper-note  (panel 15, SOL)
 41.9 s  story-scuffle  (panel 15a)
 43.3 s  story-breeze  (panel 16, shared)
 45.9 s  story-blip  (panel 17, shared: the soft pop)
```

## Fixes after the first look

`fixes/`: palms, dusk gate, bench, pond, cut from the comic reader at
1440 x 900 (2x), some enlarged 2 or 3 times. The matching pictures in
`backdrops/667-en` and `1440-en` are new; `667-vi` still has the old ones.

## The Keeper's phase, "Gray Is a Color"

`phase/`: Prismell's story phase in the game's own raid scene (in the visual
harness), in five moments: it waits for you, you hold the light, the Glare,
the lances, the last pane's gray rainbow. At 852 x 393 with the Dynamic
Island in Spanish, 667 x 375 and 1440 x 900 in Vietnamese, and `-calm`: Low
graphics with Reduce motion on. `zoom-4x/`: the window, the eye, the ring and
the lanes at 4x, nearest neighbor.

`fixes/window-box-brackets.png`: the glasshouses' window boxes now hang on
brackets (docs/scenery-style.md, section 8).

## Second choices for three sounds

`sounds/second-choices.mp3`: each first choice (A), then its second (B), at
the same loudness. All CC0, from packs already credited
(`sounds/second-choices.py`). Not listened to either.

```
  0.0 s  story-sigh, first choice (A), peak 0.02, 1.11 s
  1.8 s  story-sigh, second choice (B), peak 0.02, 1.23 s
  4.4 s  story-squeak, first choice (A), peak 0.03, 0.39 s
  5.5 s  story-squeak, second choice (B), peak 0.03, 0.60 s
  7.5 s  story-polish, first choice (A), peak 0.04, 2.11 s
 10.4 s  story-polish, second choice (B), peak 0.03, 2.32 s
```

## The window, redrawn (rule 12)

`phase/window-directions/today-a-b.png`: the flat window beside two new ones,
in the real fight. A, cut crystal in a gilt frame, is built on
`claude/story-chapter-5-stages` and is what `phase/` now shows. B, petal
panes in carved marble, is a prototype (`b-prototype.ts.txt`).

### After LEAD's review

`phase/*.webp` are new: Prismell stands clear of the window, no name tag
covers a prism or its arrow, the Glare's eye is a pearl in dark glass with a
gilt rim, and the panes fill with Prismell's own seven colors, then drain to
the seven grays as the rainbow spreads. `phase/after-review/`: before (left)
and after at 667; plain white panes (left) against color, then gray; the eye
before, after and at desktop, enlarged with nearest neighbor. The two action
labels are still the old ones here: #1563 changes them.

## Rule 12: door, counter, hall window

`rule-12/`: the game's own comic reader, before on the left, after on the
right (`before-after-desktop` 1440 x 900, `before-after-phone-667` 667 x 375
at 2x): Madame Sunny's door, Trinket's door, the counter, the stall, the
hall, the gray rainbow. Enlarged from the shipped pictures, before left or
above: `door-3x`, `counter-2x`, `trinket-box-3x`, `stall`; `hall-window-2x`
is the new window alone. `backdrops/1440-en` and `667-en` are new.

## The comics

`comics/LIST.md`: every comic the script asks for. `comics/opening/`: the
opening comic in the game's own reader, each page as it ends (`vi-667x375-*`
at 2x, `es-1440x900-*`), `zoom-3x` (nearest neighbor), and `motion-*`, frames
0.2 s apart.

The opening's five fixes: `opening/fixes-zoom-2.5x` (nearest neighbor) and
`glasses-from-behind`, the arms' ends on all 18 champions (the three pets
show none). `comics/dojo/`: the comic after T1, laid out the same way.
