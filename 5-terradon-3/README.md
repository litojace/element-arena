# Reel 5: Terradon, slower and closer

`5-terradon.mp4`, 1080x1920, 30 frames a second, 15.4 s: 13.2 s of moves, then
the end card (2.2 s). Song `pvp-alt`; every cut and every move's blow falls on a
beat. For review only. It replaces `../5-terradon-2/`.

- **30s-1..5.jpg**: every frame, 10 in a row, 3 s a sheet.
- **moves-270px-each.png**: two stills of each move at the size a phone shows.
- **cover.jpg**, **caption.txt** (the caption is unchanged).

## What happens

| Seconds      | Court          | Line                        | Story                                                                                                                                                                                         |
| ------------ | -------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0 to 4.5   | Frostbite Lake | Meet Terradon. Do not wake. | It dozes alone, 1.0 s. Shadopus hits it (1.0 s), Auralynx hits it (1.5 s). It wakes as a mountain (2.1 s), stands there, throws them at 2.7 and 3.1 s and Pangrove at 3.5 s, then looks at us |
| 4.5 to 8.6   | Neon Rooftop   | Slow? Ha.                   | Three shots, one after another (0.6 s apart). A held 1 s. Its shell goes through two, off a wall, through the third; it stands up at the far end and looks for 1.1 s                          |
| 8.6 to 13.2  | Tide Pools     | Nap time. Don't poke.       | It tucks in; dust, lance and big shot break on the shell. Quiet. The three walk up for 0.7 s; it bursts and throws all three; 1.6 s hold                                                      |
| 13.2 to 15.4 |                |                             | Play free                                                                                                                                                                                     |

## What was asked

- **Slower:** 4.5, 4.1 and 4.5 s a story (they were 2.9, 2.4 and 2.9). The game's
  own speed is untouched.
- **Closer:** the picture is 450 (shot 1), 500 (2) and 460 (3) world units high.
  It eases out to 560 and 575 in shots 1 and 3, so that the thrown foes land in
  sight; there Terradon is smaller again.
- Shot 2 follows the shell in one eased move. Glacelle and Mystowl are seen
  thrown and landing, then the picture leaves them.
- Shadopus runs in whole from the bottom. Halcyra lands beside the pool. The
  words lie on clear floor.

## Checked

- Every frame read at 30 a second.
- Turns: at most 0.63 a second (limit 1.5); no facing under 0.25 s.
- Each move hits all three foes while its shot shows, and each throw ends inside
  the picture (`tests/unit/reels-2-0-terradon.test.ts`).
- Sound: -14.0 LUFS, peak -1.7 dB. **New:** the small hits before each big move
  were silent, in `../5-terradon-2/` too, because only the big moves were kept.
  Now every hit has its sound, within 0.04 s of the picture; the levels round each
  were measured. **Nobody has listened to it yet.**

## Not perfect

- Lumoth lands low in the last shot (95 % down), where the app lays its buttons
  and caption over the picture.
- A green heal pick-up of the court appears beside Terradon in shot 2.

Game: claude/game-2-0 at 191009819, High graphics, default looks. Staged: where
each stands, runs and casts; the hits, throws and effects are the game's own.
Hidden: names, health bars, numbers, rings round the feet.
