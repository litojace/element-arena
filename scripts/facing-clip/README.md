# Facing clip

Counts how often fighters turn in a fight, as drawn, and films it at 844×390,
30 frames a second. The fight runs on the game's own server code in the page,
with its chance seeded, so two builds play the same fight.

```bash
OUT=/tmp/facing NAME=duel FILM=1 PW_CHROMIUM=/opt/pw-browsers/chromium \
  npx playwright test --config scripts/facing-clip/playwright.config.ts --trace off
```

It prints, for each fighter, `turns` (changes of view a second) and `jerks`
(turned back to the view it had within 0.35 s), and writes every frame's view,
pose, walk and aim to `<NAME>.json`.

| Variable         | What                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WHO`            | `bots` (all are bots, watched), `person` (two thumbs: you walk to and fro past a foe who stands 150 units away, the attack held), `flee` (you run from a foe and tap the attack), `cast` (you run and cast your skills and ultimate in turn), `circle` (you go round a foe, the attack held) or `parade` (four walk left and attack to the right: walking backwards; use `MODE=teams`) |
| `MODE`           | `duel`, `teams` or `raid` (`BOSS` says which)                                                                                                                                                                                                                                                                                                                                          |
| `BOT`            | the bots' level, `hard` unless said                                                                                                                                                                                                                                                                                                                                                    |
| `HEROES`         | champions, comma separated                                                                                                                                                                                                                                                                                                                                                             |
| `SKINS`          | a skin for each, without the champion's name (`SKINS=wayfarer,moonlit-tea`)                                                                                                                                                                                                                                                                                                            |
| `COURT`          | the court's id; `classic` unless said, `cloud-deck` has nothing standing on it                                                                                                                                                                                                                                                                                                         |
| `SEED`           | the fight                                                                                                                                                                                                                                                                                                                                                                              |
| `SECONDS`        | how long, 20 unless said                                                                                                                                                                                                                                                                                                                                                               |
| `TAP`            | `flee`: seconds between two taps, 0.9 unless said; 0 holds it                                                                                                                                                                                                                                                                                                                          |
| `GRAPHICS`       | `low` (unless said), `medium`, `high`                                                                                                                                                                                                                                                                                                                                                  |
| `MOTION=reduced` | Settings → Reduce motion is on                                                                                                                                                                                                                                                                                                                                                         |
| `SCALE`          | pixels to a point, 2 unless said; 3 for a close-up                                                                                                                                                                                                                                                                                                                                     |
| `FILM=1`         | also `<NAME>.mp4` (needs ffmpeg), and its frames for `close-up.py`                                                                                                                                                                                                                                                                                                                     |
| `LABEL`          | words for the close-up's corner                                                                                                                                                                                                                                                                                                                                                        |
| `BEFORE=1`       | draws the angle as before `battle/steady-facing.ts`: the walking direction between two shots                                                                                                                                                                                                                                                                                           |
| `TRAIL=face`     | draws trails behind the face, as before `skins/trail-back.ts`                                                                                                                                                                                                                                                                                                                          |
| `FEET=run`       | walks backwards with the legs of a run, as before `animation/footwork.ts`                                                                                                                                                                                                                                                                                                              |

`close-up.py` puts films of one fight into one close-up, one above the
other (its first lines say how). Films of the same fight stay in step.

The rule itself: `apps/client/src/battle/steady-facing.ts`, tested by
`tests/unit/steady-facing.test.ts`.
Where trails lie: `apps/client/src/skins/trail-back.ts`, tested by
`tests/unit/trail-back.test.ts`.
How a fighter steps when it walks away from what it faces:
`apps/client/src/animation/footwork.ts`, tested by
`tests/unit/footwork.test.ts`.
