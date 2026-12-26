# Reel 5: Terradon, with throws you can see

`5-terradon.mp4`, 1080x1920, 30 frames a second, 15.4 s: 13.2 s of moves, then
the end card (2.2 s). Song `pvp-alt`. For review only. It replaces
`../5-terradon-3/`, whose edit was approved: the same fights, camera, words, cuts
and sound, filmed again because the game now draws a thrown foe flying (#1889).

- **30s-1..5.jpg**: every frame, 10 in a row, 3 s a sheet.
- **throws-before-and-after.jpg**: the first throw of each story, every frame;
  each time the upper row is `../5-terradon-3/`, the lower one this film.
- **moves-270px-each.png**, **cover.jpg**, **caption.txt** (caption unchanged).

## What happens

| Seconds      | Court          | Line                        | Story                                                                                                                                                                                         |
| ------------ | -------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0 to 4.5   | Frostbite Lake | Meet Terradon. Do not wake. | It dozes alone, 1.0 s. Shadopus hits it (1.0 s), Auralynx hits it (1.5 s). It wakes as a mountain (2.1 s), stands there, throws them at 2.7 and 3.1 s and Pangrove at 3.5 s, then looks at us |
| 4.5 to 8.6   | Neon Rooftop   | Slow? Ha.                   | Three shots, one after another (0.6 s apart). A held 1 s. Its shell goes through two, off a wall, through the third; it stands up at the far end and looks for 1.1 s                          |
| 8.6 to 13.2  | Tide Pools     | Nap time. Don't poke.       | It tucks in; dust, lance and big shot break on the shell. Quiet. The three walk up for 0.7 s; it bursts and throws all three; 1.6 s hold                                                      |
| 13.2 to 15.4 |                |                             | Play free                                                                                                                                                                                     |

## The throws, measured

World units each thrown foe crosses from one drawn frame to the next, at 30 a
second, read from the client while it replays the fight (`drawn.spec.ts`). None
crosses its throw in one frame.

| Throw                         | Units | Frame by frame   | Most in one frame |
| ----------------------------- | ----- | ---------------- | ----------------- |
| Mountain, all three alike     | 220   | 41 69 52 36 19 3 | 31 %              |
| Shell, Glacelle               | 140   | 84 35 18 3       | 60 %              |
| Shell, Mystowl                | 125   | 30 47 31 15 1    | 38 %              |
| Shell, Tidefin                | 140   | 32 52 35 18 3    | 37 %              |
| Shell bursts, Lumoth, Halcyra | 300   | 52 90 70 50 29 9 | 30 %              |
| Shell bursts, Voltkit         | 173   | 36 59 43 26 9    | 34 %              |

Glacelle is held one frame by the hit and then goes two frames' way at once; the
film shows it starting at the shell and landing four frames later.

## Checked

- Every frame read at 30 a second, and the throws at 300 px a frame.
- The same snapshots were replayed, so the fight is the same frame for frame. What
  differs from the last film: the throws, and what sits on the thrown (sparks, the
  hit's flash), now with them; some dust and the breathing are at another moment.
- The sound track is the last film's, bit for bit: -14.0 LUFS, peak -1.7 dB.
  **I can't hear it.**

## Not perfect

- Lumoth lands low in the last shot (95 % down), where the app lays its buttons
  and caption over the picture.
- A green heal pick-up of the court appears beside Terradon in shot 2.

Game: claude/game-2-0 at 47c3dfe47, High graphics, default looks. Staged: where
each stands, runs and casts; the hits, throws and effects are the game's own.
Hidden: names, health bars, numbers, rings round the feet.
