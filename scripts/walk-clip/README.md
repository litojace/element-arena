# How champions walk: films and numbers

A walk is judged moving, so these film it at 60 frames a second and measure
it. The walk itself: `apps/client/src/animation/walk.ts` (the steps) and
`walk-legs.ts` (each champion's gait, and where a leg goes).

Run each with
`npx playwright test --config scripts/walk-clip/playwright.config.ts <name> --trace off`.
The page's clock is stopped and stepped a frame at a time, so a film is even
however slow the machine is, and two builds play the same scene. To compare
two builds, run each from its own checkout with its own `VISUAL_PORT`.

| Name    | What it films                                                                                                                                                                                                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lab`   | The battle rig alone, large, at set speeds: `SPEEDS`, `WAYS` (right, left, down, up, slant, back, strafe), `STOPS=1` to stand (`STANDS` seconds), walk and stop, `KO=1` to stand and be knocked out, `SITS=1` to stand and sit down, `UP=1` to get up again |
| `comic` | A story comic: `COMICS=ch1.opening`, `YOU=voltkit`                                                                                                                                                                                                          |
| `plaza` | `HEROES` walking in a row about the Plaza: there and back, down and up, a stop                                                                                                                                                                              |
| `fight` | A duel, `HEROES=<you>,<foe>`: `WHO=run` (you run to and fro), `person` (and attack), `flee`, `circle`; `COURT`, `GRAPHICS`                                                                                                                                  |

Every one takes `SKINS` (a skin's name without its champion, in the order of
`HEROES`; not `comic`), `SECONDS` and `FROM` (not `lab`), `FPS`, `SCALE`, `OUT` and
`NAME`, and `MOTION=reduced` for Reduce motion. `lab`, `comic` and `fight` also save what the rigs drew as JSON
(`feet.ts`), which `walk-numbers.ts` turns into numbers: steps a second, how
far the body goes up and down, its hardest jolt from one frame to the next,
and how much of the ground a planted foot slides over.

Two films beside each other, "Hiện tại | Mới", at real speed and then at half
speed closer up:

```bash
npx tsx scripts/walk-clip/side-by-side.ts out.mp4 "Quảng trường" \
  base/walk-frames new/walk-frames 1000x770+330+0 500x385+590+200
```
