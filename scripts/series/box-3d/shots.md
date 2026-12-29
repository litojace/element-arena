# Which view the box has in each shot

For the film sessions: put the four numbers in the box's pose as `view` (what each
is: [README.md](README.md)). Nothing is in a film yet.

- **`above` and `far`** come from the place's own camera. They are measured, not
  chosen. A set that writes down no distance has one assumed: the woods and the
  bridge (900).
- **`turn`** is how the box stands there and the little that the camera is off to
  one side. How it stands is chosen, by these rules:
  - On a head that looks to the right −58, to the left +58, to us 0, away 180.
  - Whoever reads it has the front turned to them.
  - Where a camera goes round to another side, the box does not turn with it.
  - Its number stays easy to read, so never past 35 where the shot needs it; but
    never on a head, where the box is turned as the head is (`HEAD_TURNS`).
- A box in two shots in a row that stands still has the same numbers in both.
- Whoever holds it, leans on it or listens at it: look at paws and ears again.
- At the door, set the box back to y 562 (567 today): turned, its near corner else
  comes over the edge of the sill.
- A box on the ground needs its shadow from the same view
  (`studio.boxShadow(…, view)`). The door and the treehouse pass it on; the woods'
  scenes call it themselves.

## Episode 1

“Seen” is what I looked at with these numbers in, in a trial that is not in the
branch: [the sheet](../renders/box-ep1-tried.jpg). The rest follows from the same
place and pose, and has not been looked at.

| Shots  | Times         | Place and camera                              | The box                                                         | turn    | tilt  | above   | far  | Seen                                 |
| ------ | ------------- | --------------------------------------------- | --------------------------------------------------------------- | ------- | ----- | ------- | ---- | ------------------------------------ |
| 01, 02 | 0:00–0:04     | Treehouse, eye right of the table, 8° over it | Three-quarter, a little of its right side                       | 11      | 0     | 7.8     | 1210 | 0:01.0                               |
| 11–19  | 0:28.4–0:46.5 | Door, 15° over it                             | On the sill, left there askew: its left side                    | −17.5   | 0     | 15.2    | 930  | 0:30.6, 0:35.5                       |
| 20     | 0:48.5–0:50.8 | The same                                      | The same, tipped by Voltkit (`tip` as today)                    | −17.5   | 0     | 15.2    | 930  | 0:49.8                               |
| 21–28  | 0:54.5–1:15   | Treehouse, all three round the table          | Three-quarter, its right side                                   | 21.5    | 0     | 7.8     | 1210 | 0:57.0                               |
| 29–32  | 1:20–1:33.9   | Treehouse, close, Voltkit's ear on the lid    | As in the cold open: it is the same listening                   | 11      | 0     | 7.8     | 1210 | 1:27.0                               |
| 33a    | 1:37.3        | Long road, five champions up                  | On the head, which nobody sees from above: `heldView`           | −59→−66 | 0     | 14      | 1750 | [1:38.8](../renders/box-ep1-33a.jpg) |
| 34     | 1:42.3        | Road, one champion up: level with the box     | On the head, to the right; its lid is a line                    | −58     | 0     | 2       | 900  | 1:43.0                               |
| 35, 36 | 1:45.3–1:48.5 | The same                                      | The head looks left: its right side                             | 58      | 0     | 2       | 900  | 1:45.9                               |
| 36→37  | as it turns   | The same                                      | Round with the head (`side`): 58 → −58                          | 58→−58  | 0     | 2       | 900  | no                                   |
| 37, 38 | 1:48.5–1:50   | The same                                      | Thrown: it tumbles, lid to us (`tip`, `turn` as today)          | −58     | 0→35  | 0       | 900  | 1:49.2                               |
| 39     | 1:54.1        | Road; the bubble is over the eye line         | It hangs: its underside shows, no lid                           | 32      | −18   | −6      | 900  | 1:54.8                               |
| 39→40  | as it sinks   | The same                                      | It levels as it comes down                                      | 32→16   | −18→0 | −6→12.5 | 900  | no                                   |
| 40–44  | 1:56.6–2:08.7 | Road, 12.5° over it                           | On the road, its right side: the board springs out there        | 16      | 0     | 12.5    | 920  | 1:59.0, 2:04.3                       |
| 45, 46 | 2:09.3–2:12.3 | Bridge, level with the box                    | On the head, to the right                                       | −58     | 0     | 1       | 900  | 2:11.2                               |
| 47–55  | 2:12.3–2:35   | Camp by the road, 16° over it                 | By the sleepers, its left side; **10 and 9 the very same view** | −14     | 0     | 16      | 940  | 2:18.5, 2:24.6 (night: 2:15.6)       |
| 56–63  | 2:35.4–end    | The same camp, from the trees                 | The same                                                        | −14     | 0     | 16      | 940  | no                                   |

## Episode 2

`above` and the camera's side are the film's own numbers
(`episodes/ep2/plan/box-views.md`, at 9cffe38f5); I have not drawn any of these. That
file already works them out for each moment, so rather than typing them in:
`view: { turn: stands + beside, tilt, above: over, far }`, with `stands` from here.

**Camera A sees the kitchen from the front, camera B down the bench from its right
end.** So a box whose front is to A shows B its right side, and one whose front is to
B shows A its left side.

| Shots      | Camera     | The box                                                     | stands | turn    | tilt  | above     | far  |
| ---------- | ---------- | ----------------------------------------------------------- | ------ | ------- | ----- | --------- | ---- |
| 1          | A, low     | Shoved left, Voltkit behind it: its right side              | 0      | 27      | 0     | 3         | 1700 |
| 4, 6       | A, wide    | On the head, which looks left                               | 58     | 58→66   | 0     | −1        | 1700 |
| 5          | A          | On the head, to us                                          | 0      | 2       | 0     | 6         | 1700 |
| 7          | A          | On the head, which looks left                               | 58     | 60      | 0     | 6         | 1700 |
| 8          | A, high    | The same, `heldView`                                        | 58     | 63      | 0     | 14        | 1700 |
| 9          | A          | On the head, to us                                          | 0      | 0       | 0     | 6         | 1700 |
| 10, 12, 15 | A, low     | On the head, to us: only its front                          | 0      | 0, 6, 0 | 0     | −1        | 1700 |
| 11         | A, high    | On the head, to us: `heldView`                              | 0      | 6       | 0     | 14        | 1700 |
| 17         | A          | Set down on the bench, its front to A                       | 0      | 1       | 0     | 8         | 1700 |
| 18         | **B**      | Not moved since 17: **its right side**, no number           | 90     | 87      | 0     | 8         | 1900 |
| 21–23      | A          | The same as 17, Cindrake at its end                         | 0      | 1, 6, 1 | 0     | 8         | 1700 |
| 24, 25     | A          | Snatched: carried off to the left                           | 20     | 24→31   | 0     | 8, then 3 | 1700 |
| 30         | A          | Shoved left along the bench                                 | 0      | 15→20   | 0     | 8         | 1700 |
| 31, 33     | A          | The same, Voltkit on its back end                           | 0      | 5, 3    | 0     | 8         | 1700 |
| 36         | **B**      | Still as A had it: **its right side**, small                | 90     | 88      | 0     | 6         | 1900 |
| 39         | B          | In the air, two turns: comes round to its front as it drops | 90→0   | 90→5    | −35→0 | −7→11     | 1900 |
| 40, 41     | B          | In Pyranda's arms (`tip` as today)                          | 18     | 23      | 0     | 11, 4     | 1900 |
| 43         | B          | The same, as the spoon falls: more lid                      | 0      | 3       | 0     | 14        | 1900 |
| 50         | B          | Held up before a face: only its front                       | 0      | 3       | 0     | 9         | 1900 |
| 51         | B          | Set down, number to B: a clear lid                          | −14    | −18     | 0     | 15        | 1900 |
| 55         | B          | The same                                                    | −14    | −18     | 0     | 9         | 1900 |
| 56, 57     | **A side** | Not moved since 51: **its left side**, small, no number     | −104   | −103    | 0     | 10        | 1700 |
| 58–64      | B          | The same as 55; **9 and 8 the very same view**              | −14    | −18     | 0     | 9         | 1900 |

- 18, 36, 56 and 57 are what the room says. In none of them is the box what the shot is
  about; if the number should be read there all the same, use 35 (18, 36) or −35.
- 1 is at 27 because the camera is that far to its side. The kitchen draws such a shot
  as through a shifted lens: the front stays square there and only the side slants. Ours
  turns the whole box. Up to about 10 one can't tell; look at 1 and 30.
- The knock, which moves one plank's end by hand on the front today, is now `plank`
  in the box's pose, its `side` the one where Mossloth is
  (`props/box-knocked-plank.ts`).

## Episode 3

From `episodes/ep3/plan/shots.md` and `roof-map.ts` at 3ed865398. The camera stands 12
away and 1.75 up, so it is nearly level with the box all night. **Its height hardly
changes the box here; how it is turned does.** Shots 3 to 24 and 47 have the numbers of the film's own
cameras (its session, 29 Dec); the others are read from the plan. I have not drawn any
of these.

| Shots                     | Camera        | The box                                                                                  | turn                        | tilt | above  | far  |
| ------------------------- | ------------- | ---------------------------------------------------------------------------------------- | --------------------------- | ---- | ------ | ---- |
| 1, 27                     | Facing        | Hugged, flying backward, its holder faces left                                           | 25                          | 0    | 5      | 2000 |
| 3, 4, 6, 8, 9, 11, 13, 16 | Facing, close | On the head, its front to us; `turn` of the pose −2° in 4, 2° in 8                       | 7, −2, −2, 2, −1, −2, −1, 3 | 0    | 2 to 3 | 2200 |
| 10                        | Along         | On the head, **from behind: its back**, no number                                        | 180                         | 0    | 2      | 2200 |
| 18                        | Facing        | Held, flying; `turn` of the pose 16°                                                     | 0                           | 0    | 4      | 2200 |
| 19 to 22, 24              | Close         | Held, hanging on the tail; `turn` of the pose −6°                                        | 0 to 3                      | 0    | 4      | 2200 |
| 25, 26, 28                | Facing, close | In the arms, running left                                                                | 30                          | 0    | 5.5    | 2100 |
| 32                        | Close         | Pops loose, off to the right: its underside                                              | 30→−30                      | −35  | 2      | 2100 |
| 33                        | Close         | Clunk, on the tail                                                                       | −20                         | 8    | 5      | 2100 |
| 37, 39, 40                | Facing, close | In Coilemur's lap, leaning back                                                          | 14                          | 10   | 6      | 2100 |
| 42–44, 46, 47             | Facing, close | Set down between Mossloth (left) and Coilemur: **the left side, where it knocks**, shows | −18                         | 0    | 7      | 2100 |
| 49, 50                    | Close         | Not moved; **8 and 7 the very same view**                                                | −18                         | 0    | 7      | 2100 |
| 52                        | Close         | Held out from right to left                                                              | 14                          | 0    | 5      | 2100 |
| 53                        | Close         | Beside Voltkit                                                                           | −18                         | 0    | 7      | 2100 |
| 55                        | Along, near   | In the glass elevator, the 7 to us; a clear strip of lid                                 | −2                          | 0    | 5      | 1420 |
| 61                        | Along, close  | The same                                                                                 | 2                           | 0    | 4      | 710  |
| 60, 62                    | Along, far    | The same; a thin strip of its left side, as of the cab's                                 | −5                          | 0    | 4      | 3900 |

- 40 is measured: camera 15 up (`above` 14 there), Coilemur on a low seat; and 55: the level camera, whose
  view the roof's edge soon ends ([block-out](../block-out/README.md), “Measured”).
- 55, 60, 61 and 62 are worked out from the cameras of `shots/second-visitor.ts` at 79865e97b, which stand in
  three places. Staged with 0 / 2 / 3800 for all, the 7 reads the same; only the lid and the left side differ.
- 5 too is from behind now, says its session.
- In 10 the plan has the two from behind, so the 8 can't be seen. That is right.

## Before a film takes this in

- Episodes 2 and 3 draw the box's old two pictures themselves (`put(c, box.body)`,
  `put(c, box.lid)`), which are gone. Where they do, call
  `drawBoxSeen(c, box, seenBox({ ...FRONT, ...view }), { lid, side, roll })`:
  `episodes/ep2/cast/box-drawing.ts` and `box-alone.ts` (on episode 3's branch also
  `held-box.ts`). `BOX.depth` (`boxOutline` in episode 2's
  `held-box.ts`) is no longer there either: how high the lid's far edge is
  in the picture comes from `seenBox(view).at([x, 70, 48])`.
- `drawBoxSeen` counts from the middle of the foot's near edge, as `box.body` did.
