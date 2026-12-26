# Reel 5: Terradon, remade

`5-terradon.mp4`, 1080x1920, 30 frames a second, 10.4 s: 8.2 s of moves, then
the end card. Song `pvp-alt`; every cut and every move's blow falls on a beat.
For review only. It replaces `../5-terradon/`, whose foes only stood there.

- **30s-1..4.jpg**: every frame, 10 in a row, 3 s a sheet.
- **cover.jpg**: a frame of the first shot, enlarged 1.35 times, with its line.
- **caption.txt**: the written one, now "Meet Terradon". Aftershock is left out,
  since the Reel doesn't show it, and the last line is a question.

## What happens

| Seconds     | Court          | Line                        | Story                                                                                                                    |
| ----------- | -------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 0.0 to 2.9  | Frostbite Lake | Meet Terradon. Do not wake. | Two foes hit it, a third runs in. At 0.8 s it wakes as a mountain, walks into all three and throws each one, looks at us |
| 2.9 to 5.3  | Neon Rooftop   | Slow? Ha.                   | Three shoot from far away. At 4.3 s its shell goes through two, off a wall, through the third                            |
| 5.3 to 8.2  | Tide Pools     | Nap time. Don't poke.       | Dust, a lance and a big shot break on the shell. The three come to look: at 7.4 s it bursts and throws all three         |
| 8.2 to 10.4 |                |                             | Play free                                                                                                                |

Nine different foes, so no shot looks like the one before. Terradon turns to
us at the end of each.

Staged: where each one stands, runs and casts. The hits, throws and effects are
the game's own. Hidden: names, health bars, numbers, rings round the feet.

## Checked

- Every frame read at 30 a second.
- Turns a second: 1.03 at most (limit 1.5); no facing under 0.25 s.
- Every thrown foe lands inside the picture (a test in the code holds it). The
  game throws in one tick, so one that landed outside seemed to vanish.
- Sound: -14.1 LUFS, peak -2.0 dB. 13 casts, hits and bursts measured, each heard
  within 0.03 s of the picture. **Nobody has listened to it yet.**

## Not perfect

- Shadopus walks out at the bottom left at 2.0 s, partly cut for 0.3 s.
- Halcyra's burst lands it in a pool; the game lets fighters stand there.
- Its aiming lines pass behind the words for 0.5 s at 6.3 s.
- After the last throw the first shot stays 0.9 s and the third 0.8 s, not 0.3 s:
  the look at us is there. One beat less each is a quick change.
- 10.4 s is near the short end of 10 to 18 s; nothing was padded.

Game: claude/game-2-0 at 8143fd45a, High graphics, default looks. No fire hero is
in it, so the coming burn marks don't touch it.
