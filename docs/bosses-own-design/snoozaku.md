# Snoozaku: the moon that dozed off on duty

The Snoozaku (`somnara`) of version 2.0, sheet B, chosen by the owner on 27
December 2026: it was to guard people's dreams, fished them up in its hammock
instead, and fell asleep over them. Its code is
`apps/client/src/boss-redesign/snoozaku-moon/`. The baku before it stays as look
`a`, for the sticker players own.

- [The sheet the lead approved](snoozaku-moon-2.webp), and
  [the first round](snoozaku-moon-1.webp)
- Its raid, in motion: [High](snoozaku-raid-high.mp4), [Low](snoozaku-raid-low.mp4)

## Far to near

The same in every view, only the cap changes its place (`stand.ts`):

1. The cloud's far half.
2. The moon, the lashings and the lamp's arm; its face on it.
3. The cap and its bob, where its horn is the far one: three-quarters, profile
   and three-quarters from behind.
4. The hammock's far edge, the dreams (the far one first), its near edge.
5. The near horn, where the dreams pass behind it.
6. The cap from straight in front and straight behind.
7. The lamp, plumb from its arm however the horn tips.
8. The cloud's near half, which the moon lies in.

## Its temper

It is a child woken from its nap, never a beast: round pupils, heavy lids with
one lower than the other, and no teeth in any mood (the owner, 27 December).
What it breathes out leaves by the side of its mouth and rises outside its cap,
never over an eye (`boss-skills/snoozaku/breath-path.ts`). Before and after:
[its face and its breath](snoozaku-face-and-breath.webp).

| Chapter | Face                          | Net and dreams                   | Cloud                          |
| ------- | ----------------------------- | -------------------------------- | ------------------------------ |
| 1       | asleep, a frown now and then  | whole, three dreams in it        | white                          |
| 2       | one eye open, a pout          | frayed                           | darker                         |
| 3       | both eyes open, a grumpy pout | torn, the dreams float beside it | a storm, small sparks under it |
| Beaten  | dizzy, on its side            | the dreams rise and fade: home   | as it was                      |

## What each attack comes from

| Attack         | From                                                     |
| -------------- | -------------------------------------------------------- |
| Lullaby Rings  | its mouth, humming                                       |
| Nightcap Slam  | its cap: grown out of the brim and whipped down the lane |
| Dream Bubbles  | over the net                                             |
| Falling Stars  | the lamp: it shakes it, and stars fly up out of it       |
| Thunder Snore  | its mouth, the cap blown back                            |
| The Nightmare  | dark cloud boiling out of the net                        |
| A solved dream | the runes' stars rush to the lamp, its weak spot         |

- Nightcap Slam is the attack `tail-splash`: the same id, lane, warning and
  damage. Only its name and its drawing changed (it was Trunk Slam). An older app
  has its own words and its own drawing for that id, so nothing breaks there; it
  goes on saying Trunk Slam.
- The long cap goes round the outside of the face (`ROUND` in
  `boss-skills/snoozaku/cap-line.ts`): straight down its lane it hid an eye.
- A Spire captain that borrows the attack keeps version 1's drawing.

## Cost, and the levels

| At rest                | The baku | The moon |
| ---------------------- | -------- | -------- |
| Atlas in memory        | 4.79 MB  | 4.97 MB  |
| Images (cells) a frame | 38       | 40       |
| Draw calls             | 3        | 3        |
| Pixels, chapter 1      | 144k     | 158k     |
| Pixels, chapter 3      | 144k     | 170k     |

Its body is placed in at most 22 pieces, tested over every move and side
(`tests/unit/boss-redesign-snoozaku-moon.test.ts`). Low keeps every piece and
every warning, with fewer puffs, notes and folds. With Reduce motion it holds
still: its lamp plumb, one bolt lit in its storm, its faces and net as ever.

Its raid-end pictures are brought down by one scale to what a phone's results
have room for (`scripts/boss-redesign/end-fit.ts`).
