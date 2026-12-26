# Sounds for the New Year Reel

Made for the Instagram session, to mix under the Reel's song. Nothing in the
game plays them, and this folder never goes to `main` (it is on
`claude/skill-sounds-v2`). The owner has not heard them yet.

Mono WAV, 44.1 kHz, 16 bit, each with its peak at -1 dBFS: set the levels in
your mix. "Hit" is where its blow or toot starts, to line it up with the picture.

| File                          | What                                                              | Length | Hit    |
| ----------------------------- | ----------------------------------------------------------------- | ------ | ------ |
| `new-year-boom-gold-1.wav`    | A big shell overhead: a round thud, then gold sparks raining down | 3.15 s | 0.00 s |
| `new-year-boom-gold-2.wav`    | The same, deeper and longer: for the finale                       | 3.80 s | 0.00 s |
| `new-year-far-pop-1.wav`      | A shell over the next town                                        | 1.45 s | 0.01 s |
| `new-year-far-pop-2.wav`      | Another, duller                                                   | 1.48 s | 0.00 s |
| `new-year-far-pop-3.wav`      | Two knocks, the second louder (0.07 s), and a little crackle      | 1.37 s | 0.00 s |
| `new-year-far-pop-4.wav`      | Another, the lowest, with a little crackle                        | 1.27 s | 0.01 s |
| `new-year-sparkler-loop.wav`  | A sparkler in the hand; repeats without a seam                    | 4.00 s | –      |
| `new-year-fuse-hiss-loop.wav` | A fuse burning, spitting a spark or two; repeats                  | 3.00 s | –      |
| `new-year-rocket-rise.wav`    | Out of the tube, a whistle and a whoosh climbing away             | 2.55 s | 0.00 s |
| `new-year-party-horn-1.wav`   | A paper party horn: one toot, held on A4                          | 0.74 s | 0.03 s |
| `new-year-party-horn-2.wav`   | "Toot-tooot": A4, then up to D5                                   | 0.92 s | 0.03 s |
| `new-year-splash-small.wav`   | Something small drops into water                                  | 0.87 s | 0.01 s |
| `new-year-fountain-loop.wav`  | A fountain across the square; repeats                             | 6.00 s | –      |

- **Rocket, then boom:** lay the boom 2.5 s after the rocket's start.
- **Many pops:** play them 1 to 3 semitones up or down and at different
  levels, left and right, so no two are the same.
- **Loops:** lay each copy straight after the last one, with no crossfade.
- **On a phone** the booms' lowest part is lost, as with real fireworks; what
  carries them there is the crack and the crackle.

## Where they come from

Layered from the CC0 recordings listed in
`apps/client/src/sounds/skills/CREDITS.md`, from these OpenGameArt pages:
25 CC0 bang/firework, 100 CC0 SFX, 100 CC0 SFX 2 and 40 CC0 water/splash
(rubberduck), Electricity sound effects (BMacZero), Fire crackling
(AntumDeluge), Flare ignition (qubodup) and Swishes (artisticdude). The
rocket's whistle, the horn's reed and the thud under the booms are made in
the script.

Make them again:

```bash
python3 scripts/sounds/bake-reel.py <downloads> docs/audio/new-year-reel
```

`scripts/sounds/reel_sheets/new_year.py` says what goes into each.
`<downloads>` is laid out as `scripts/sounds/skill_sheets/recordings.py` says.
