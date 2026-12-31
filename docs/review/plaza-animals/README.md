# The Plaza's animals: first sample (dog, cat, pigeon, duck)

Review pictures only; they leave with the pull request.

- `poses-4x.png`: every pose, today over new, 4x.
- `sit-takeoff-landing-5x.png`: the corgi sitting down, the pigeon leaving the ground and landing, moment by moment (seconds).
- `real-plaza-close-day.png`, `-night.png`: the same animals cut from the real screens (844x390), 6x a CSS pixel.
- `plaza-<size>-<day|night>.jpg`: whole screens, today left, new right.
- `walk-today-new.mp4`: at the game's own speed, 30 frames a second. The cat and the duck walk only in this clip: in the game the cat keeps its bench and the ducks stay on the water.

## Every animal today

Size: about, in CSS px on a phone (both 844x390 and 667x375 show the Plaza at 0.8).

| Animal       | Phone size   | How many                    | Where                         | Poses                           | How it is drawn                    |
| ------------ | ------------ | --------------------------- | ----------------------------- | ------------------------------- | ---------------------------------- |
| Corgi        | 44x36        | 1                           | round the square              | walk, stand and pant, sit, bark | baked parts, live legs             |
| Cat          | 40x35        | 1                           | on the northwest bench        | asleep, awake (you come near)   | baked parts, live tail             |
| Pigeon       | 28x18        | 8                           | the square                    | stand, walk, peck, fly          | baked parts, live legs, wings      |
| Sparrow      | not measured | 1, and a passing flock of 6 | the square; across the sky    | the same                        | the pigeon's way                   |
| Ducks        | 47x30        | 2 (drake, hen)              | the pond                      | swim, dabble                    | baked                              |
| River ducks  | 43x27        | 3 (1 drake, 2 hens)         | the river past the north edge | swim                            | the same art                       |
| Fishing duck | by screen    | 1 drake                     | the fishing close-up          | swim                            | the same art                       |
| Koi          | not measured | 3                           | the pond                      | swim, jump                      | see `gfx-animals.ts`               |
| Butterflies  | not measured | 7, and small plain ones     | flower beds, trees            | flutter                         | see `gfx-animals.ts`               |
| Dragonflies  | not measured | 3, and 2 while fishing      | the pond                      | hover, dart                     | the fishing two have their own art |

A crow is drawn in the code but never shown. Low graphics leaves out the ambient animals.

## Measured, today → new

Mean luminance (0–255) and drawn size (world px), over two seconds of each pose.

| Pose        | Luminance     | Size          |
| ----------- | ------------- | ------------- |
| Dog, walk   | 160.7 → 164.8 | 55x45 → 53x45 |
| Dog, sit    | 162.2 → 164.7 | 48x55 → 46x51 |
| Cat, asleep | 153.3 → 154.6 | 49x37 → 55x31 |
| Cat, awake  | 154.5 → 154.7 | 50x49 → 56x41 |
| Pigeon      | 121.8 → 131.2 | 37x22 → 36x25 |
| Drake       | 137.9 → 141.2 | 59x37 → 59x36 |
| Hen         | 117.4 → 130.8 | 58x37 → 59x36 |
