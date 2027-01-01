# The Plaza's animals

Review pictures only; they leave with the pull request.

- `poses-4x.png`: every pose, today over new, 4x.
- `sit-takeoff-landing-5x.png`: the corgi sitting down, the pigeon leaving the ground and landing, moment by moment (seconds).
- `real-plaza-close-day.png`, `-night.png`: the same animals cut from the real screens (844x390), 6x a CSS pixel.
- `plaza-<size>-<day|night>.jpg`: whole screens, today left, new right.
- `walk-today-new.mp4`: at the game's own speed, 30 frames a second. The cat and the duck walk only in this clip: in the game the cat keeps its bench and the ducks stay on the water.
- `small-poses-5x.png`, `small-today-new.mp4`: the sparrow, the koi, the butterflies and the dragonflies, today over new. In the clip the butterflies and dragonflies keep to paths of their own, the same in both; the koi and the ducks are the game's, all told to leap and tip up twice.
- `small-plaza-<size>.jpg`: the same ones on whole screens, by day and by night.

## Every animal today

Size: about, in CSS px on a phone (both 844x390 and 667x375 show the Plaza at 0.8).

| Animal       | Phone size | How many                    | Where                         | Poses                           | How it is drawn                    |
| ------------ | ---------- | --------------------------- | ----------------------------- | ------------------------------- | ---------------------------------- |
| Corgi        | 44x36      | 1                           | round the square              | walk, stand and pant, sit, bark | baked parts, live legs             |
| Cat          | 40x35      | 1                           | on the northwest bench        | asleep, awake (you come near)   | baked parts, live tail             |
| Pigeon       | 28x18      | 8                           | the square                    | stand, walk, peck, fly          | baked parts, live legs, wings      |
| Sparrow      | 29x18      | 1, and a passing flock of 6 | the square; across the sky    | the same                        | the pigeon's way                   |
| Ducks        | 47x30      | 2 (drake, hen)              | the pond                      | swim, dabble                    | baked                              |
| River ducks  | 43x27      | 3 (1 drake, 2 hens)         | the river past the north edge | swim                            | the same art                       |
| Fishing duck | by screen  | 1 drake                     | the fishing close-up          | swim                            | the same art                       |
| Koi          | 22x10      | 3                           | the pond                      | swim, jump                      | see `gfx-animals.ts`               |
| Butterflies  | 25x16      | 7, and small plain ones     | flower beds, trees            | flutter                         | see `gfx-animals.ts`               |
| Dragonflies  | 16x14      | 3, and 2 while fishing      | the pond                      | hover, dart                     | the fishing two have their own art |

The crow in the old code was never shown, and is gone. Low graphics leaves out the ambient animals.

## Measured, today → new

Mean luminance (0–255) and drawn size (world px), over two seconds of each pose.

| Pose                                         | Luminance         | Size                                 |
| -------------------------------------------- | ----------------- | ------------------------------------ |
| Dog, walk                                    | 160.7 → 164.8     | 55x45 → 53x45                        |
| Dog, sit                                     | 162.2 → 164.7     | 48x55 → 46x51                        |
| Cat, asleep                                  | 153.3 → 154.6     | 49x37 → 55x31                        |
| Cat, awake                                   | 154.5 → 154.7     | 50x49 → 56x41                        |
| Pigeon                                       | 121.8 → 131.2     | 37x22 → 36x25                        |
| Drake                                        | 137.9 → 141.2     | 59x37 → 59x36                        |
| Hen                                          | 117.4 → 130.8     | 58x37 → 59x36                        |
| Sparrow                                      | 100.1 → 130.8     | 36x22 → 32x26                        |
| Sparrow, flying                              | 92.1 → 139.8      | 38x41 → 35x36                        |
| Koi, swimming (its own art, before the pond) | 91–116 → 145–153  | 27x12 → 30x20                        |
| Koi, leaping                                 | 154–168 → 166–182 | 30x17 → 32x36 (it bends up and over) |
| Butterflies                                  | 112–131 → 119–174 | 31x20 → 31x23                        |
| Dragonflies                                  | 153–158 → 161–165 | 20x17 → 22x20                        |

## Frame time

`PERF_FULL=1 LOOK=perf` (scripts/plaza-look/perf.spec.ts): by the pond with a crowd of twelve and every animal near, CPU slowed 4 times, two runs each.

| Graphics              | Today                                    | New                                      |
| --------------------- | ---------------------------------------- | ---------------------------------------- |
| Low, 2 runs           | 6.8, 7.2 ms a frame                      | 6.9, 6.9 ms                              |
| High, 7 runs in turns | median 24.9 ms, mean 24.0 (18.6 to 26.0) | median 25.3 ms, mean 25.6 (23.6 to 30.0) |

High first held about 3 ms slower (3 runs in turns: mean 23.9 against 27.0). The pictures were baked at 3x, so each needed shrunk copies, and had wide empty margins, the birds' wings above all. They are baked at 2x now, as the Plaza's other sprites, and trimmed.
34 animals (eight sparrows for a flock) drawn at once, alone, CPU not slowed: 1.8 ms today, 2.8 ms new. The harness draws on the CPU, so this compares; it is not a phone's number.
Baking them while the Plaza opens: about 10 ms today, 32 ms new, once.
