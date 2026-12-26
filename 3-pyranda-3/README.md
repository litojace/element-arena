# Reel 3: Pyranda, the last mends

`3-pyranda.mp4`, 1080x1920, 30 frames a second, 16.3 s: 14.1 s of moves, then
the end card (2.2 s). Song `pvp`. For review only. It replaces `../3-pyranda-2/`,
whose story, pace and caption were approved: same script, words and cuts.

- **30s-1..5.jpg**: every frame, 10 in a row, 3 s a sheet (the rest is the card).
- **moves-270px-each.png**: stills of each move at the size a phone shows.
- **cover.jpg**, **caption.txt** (caption unchanged).

## What was asked

- **Shot 2:** staged on another part of the court, so the whole curtain stands on
  clear floor, away from the crystals.
- **Shot 3:** the chestnuts' smoke is the game's new soft trail (#1870).
- **Cover:** Pyranda's face is clear and the first two blasts burn. In the cover's
  own fight Coilemur gets away to the side, so nobody lies in the middle; the
  film's fight is as it was.
- **Pushes** are drawn as slides (#1889).

## What happens

It wants to be left alone. Each story ends with it alone again.

| Seconds      | Court          | Line                    | Story                                                                                                                                                                                                                               |
| ------------ | -------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0 to 4.7   | Lily Marsh     | Meet Pyranda. Very shy. | Duskveil pokes it (1.2 s) and hides behind the stone frog. Two embers break on the stone. The ring shows, Glacelle leaves, and the chestnut goes over the stone and knocks Duskveil out (3.0 s)                                     |
| 4.7 to 9.0   | Crystal Hollow | Your shots? Toast.      | Voltkit hits it once, then three shoot at once. The curtain goes up (6.0 s) and burns up every shot for 1.4 s. One ember comes back out and knocks Tidefin out (7.7 s). The other two leave                                         |
| 9.0 to 14.1  | Frostbite Lake | Still shy. Promise.     | Three run at it and it backs away. The rings show; they turn round too late. The chestnuts walk down the line: Coilemur is out, Wombolder is out, Pangrove runs off burning (11.1 to 11.5 s). We come close, and only then the line |
| 14.1 to 16.3 |                |                         | Play free                                                                                                                                                                                                                           |

## The pushes, measured

World units each pushed fighter crosses from one drawn frame to the next, at 30 a
second, read from the client while it replays the fight (`drawn.spec.ts`).

| Push                          | Units | Frame by frame | Most in one frame |
| ----------------------------- | ----- | -------------- | ----------------- |
| Mortar, Duskveil              | 70    | 36 23 10       | 51 %              |
| Storm, Coilemur and Wombolder | 68    | 14 26 14 2     | 38 %              |
| Storm, Pangrove               | 38    | 16 12 5 1      | 42 %              |
| Small hits                    | 20    | 13 5 2         | 55 to 65 %        |

## Checked

- Every frame read at 30 a second; the curtain, the smoke and the cover at full
  size.
- Sound: rendered again for the new staging. -14.1 LUFS, peak -1.9 dB. Each move
  and hit starts within 0.04 s of the picture, as loud as in the last film to
  within 0.8 dB (measured). **I can't hear it.**

## Not perfect

- In shot 2 the three stand still and shoot for 1.4 s: the volley is the point.
- The falling chestnuts pass behind or over Pyranda for a few frames; the game
  drops them from above its head.
- Those knocked out come into the fight with little health, so one hit is enough.

Game: claude/game-2-0 at 47c3dfe47, High graphics, default looks. Staged: where
each stands, runs and casts; the hits, throws and effects are the game's own.
Hidden: names, health bars, numbers, rings round the feet.
