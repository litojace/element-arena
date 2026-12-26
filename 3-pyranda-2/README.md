# Reel 3: Pyranda, remade

`3-pyranda.mp4`, 1080x1920, 30 frames a second, 16.3 s: 14.1 s of moves, then
the end card (2.2 s). Song `pvp`; every cut and every move's blow falls on a
beat. For review only. It replaces `../3-pyranda/`.

- **30s-1..5.jpg**: every frame, 10 in a row, 3 s a sheet (the rest is the card).
- **moves-270px-each.png**: stills of each move at the size a phone shows.
- **cover.jpg**: the storm with the first line. The same fight, filmed with room
  for the words above its head.
- **caption.txt**: now "Meet Pyranda". Hot Coals is left out, since the Reel
  doesn't show it, and "Same kit, softer glow-up. Thoughts?" became "Shy or
  scary? Tell us", since a newcomer never saw the old look.

## What happens

It wants to be left alone. Each story ends with it alone again.

| Seconds      | Court          | Line                    | Story                                                                                                                                                                                                                               |
| ------------ | -------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0 to 4.7   | Lily Marsh     | Meet Pyranda. Very shy. | Duskveil pokes it (1.2 s) and hides behind the stone frog. Two embers break on the stone. The ring shows, Glacelle leaves, and the chestnut goes over the stone and knocks Duskveil out (3.0 s)                                     |
| 4.7 to 9.0   | Crystal Hollow | Your shots? Toast.      | Voltkit hits it once, then three shoot at once. The curtain goes up (6.0 s) and burns up every shot for 1.4 s. One ember comes back out and knocks Tidefin out (7.7 s). The other two leave                                         |
| 9.0 to 14.1  | Frostbite Lake | Still shy. Promise.     | Three run at it and it backs away. The rings show; they turn round too late. The chestnuts walk down the line: Coilemur is out, Wombolder is out, Pangrove runs off burning (11.1 to 11.5 s). We come close, and only then the line |
| 14.1 to 16.3 |                |                         | Play free                                                                                                                                                                                                                           |

## Checked

- Every frame read at 30 a second. Mended on that reading: words touching its
  ears, foes standing still in the rings, a foe cut at the corner, an ear tip left
  in the last picture.
- Turns: at most 0.82 a second (limit 1.5); no facing under 0.25 s.
- No two are struck in the same instant, each story ends on the right foe going
  down to the right move, and they fall inside the picture
  (`tests/unit/reels-2-0-pyranda.test.ts`).
- Sound: -14.1 LUFS, peak -1.9 dB. Every hit in the script is heard, within 0.04 s
  of the picture (measured). **Nobody has listened to it yet.**

## Not perfect

- In shot 2 the three stand still and shoot for 1.4 s: the volley is the point.
- The falling chestnuts pass over Pyranda for a few frames; the game drops them
  from above its head.
- Those knocked out come into the fight with little health, so one hit is enough.

Game: claude/game-2-0 at 191009819 (with the burn marks), High graphics, default
looks. Staged: where each stands, runs and casts; the hits, throws and effects
are the game's own. Hidden: names, health bars, numbers, rings round the feet.
