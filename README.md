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
