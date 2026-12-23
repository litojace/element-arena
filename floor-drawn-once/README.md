# What an ultimate leaves on the floor, drawn once

Before is `b43318bd9`, after is `949234fb4`, both on `claude/moves-2-0`. Each
sheet (`high`, `medium`, `low`, and `high-still` with Reduce motion on) puts
the same moment side by side at four times its size, with how many pixels of
the whole 1688x780 screen differ by more than 24 of 255.

What differs, and why:

- **Pyranda's husks:** they come to rest by 0.6 s instead of rocking on by a
  pixel or two. The only change in the drawing.
- **Voltkit on High and with Reduce motion:** sparks fly at random. On High
  the old build differs from itself by as much (3,595 pixels at most, against
  3,581 between old and new).
- **215 pixels in some rows:** a small mark in the top right corner of the
  screen, the same in every frame, not an effect.

Commands a frame on the floor's layer (depth .28), Low, account 1's recording
of four raiders who cast without a pause, every 13th tick from 52 to 195:

| tick   | 52     | 65     | 78     | 91     | 104    | 117    | 130    | 143    | 156    | 169    | 182    | 195    |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| before | 24,088 | 28,727 | 32,732 | 37,153 | 26,831 | 40,417 | 36,996 | 30,653 | 29,765 | 31,664 | 35,923 | 31,013 |
| after  | 18,359 | 20,252 | 13,626 | 16,140 | 22,563 | 21,518 | 19,815 | 12,822 | 22,431 | 18,288 | 13,207 | 17,359 |

It does not make the drawing measurably faster here: the median tick from 78
to 200 took 67.7 and 67.6 ms before, 66.5 and 67.3 after (`where-ms.ts`, two
runs each, a machine that draws on its processor; the after runs are from a
build before its last change, which only touched how the husks fade). The time
goes on the ground these shapes cover, and that is the same.

`floor-count.ts` and `where-ms.ts` run in `scripts/boss-skills/` next to
account 1's `raid-player.ts`.
