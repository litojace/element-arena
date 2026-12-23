# Knockout finishes

A knockout finish is a cosmetic only Story mode gives (owner, 21 Dec 2026):
when you knock an opponent out, about a second plays over them in the style
of a chapter's Keeper. Everyone in the match sees it. Looks only: no power,
never sold in the Shop.

| Finish         | Keeper      | Where it comes from      | What plays                                                                                                       |
| -------------- | ----------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Woolly Boulder | Cragmuff    | Chapter 1, 24-star chest | A gray boulder in a wool cap drops with a thud, breaks along its cracks, and leaves them lying in a nest of wool |
| Royal Bubble   | Tidelotl    | Chapter 2 (not out yet)  | A bubble closes round them, lifts them a hand high under a tiny crown, and pops                                  |
| Copycat Splat  | Inkpurr     | Chapter 3 (not out yet)  | Three ink copies rise from their puddles: two giggle behind a paw, one throws both paws up, and they sink back   |
| Nap Time       | Snoozaku    | Chapter 4 (not out yet)  | They yawn, sink onto a moon cushion, a quilt settles round their shoulders, and one bubble grows and pops        |
| Curtain Call   | Prismell    | Chapter 5 (not out yet)  | A spotlight and a rainbow come up over them, and roses land at their feet                                        |
| Lights Out     | Lumiwick    | Chapter 6 (not out yet)  | A paper lantern blows them out like a candle: they go dark, and the smoke makes a pleased little cloud           |
| Bad Hair Day   | Storm Twins | Chapter 7 (not out yet)  | The twins send a spark through them, and every hair stands on end                                                |

## When it plays

`finishFor` (`battle/knockout-finish.ts`) picks the finish worn by whoever
the server credits with the knockout (the hit event's `ko` and `source`).
None for the closing ring, overtime or your own doing, and none in raids and
the Spire, Story stages in those rooms included.

- **The knockout ended the round:** the full show, over the fallen fighter.
- **Others still fight** (2v2, free-for-all): the small version. It lies on
  the ground inside the fallen fighter's own ring, at depth −1: under every
  danger zone, warning and fighter. It is two uneven clumps of small pieces,
  never a disc or a ring, which is what a danger zone and a safe spot look
  like (`tests/unit/knockout-finish.test.ts` holds each piece to a third of
  the footprint).

It never slows, delays or moves anything: no camera, no timer, no input. The
break between rounds and the results wait 1.1 s after any knockout that ends
the round, finish or not ([knockout-pause.md](knockout-pause.md)); a finish is
drawn to have said what it has to say by then, and its last bits fade under
the screen coming in. The hit's own freeze (about 0.1 s) counts in that time.

- **It fits who it plays over.** `inkCircle` (the rig) gives the circle round
  the fallen fighter as it lies, costume included; the bubble is centred on it
  and stands 6 units off it, and the boulder grows with it.
- **The last hit's number** floats up over the fighter for 0.65 s, so nothing
  that matters is drawn there before it has faded (Tidelotl's crown).
- **It can hold the fallen fighter** (`hold`; `HeldFallen` in
  `animation/controller.ts`): solid until the finish fades instead of faint,
  or upright, facing the camera and asleep (Nap Time). With `leaves`, the
  fighter fades with the finish and is back for the next round. The first two
  finishes don't use it. Only the rig's drawing changes, never the fight.
- **Low graphics:** fewer pieces (`rich` false).
- **Reduce motion:** one held picture that fades in and out. Where it would
  hide the fighter (the boulder), it fades softly to one that shows them
  (`rest`: the wool nest).
- **A thumbnail** opens on the finish's own picture (`still`) and stays on it
  most of its loop (`finishLoop`).
- **Older apps** don't know the slot: the server sends the worn finish in
  `raidLook`, which they read slot by slot, so they show nothing.

## The slot

`knockout` is a slot like `entrance` and `victory` (`raid.ts` `RAID_SLOTS`),
saved by migration `20261222180000_knockout_finishes.sql`. The Wardrobe shows
it once you own a finish, and to everyone once Story mode is out
(`wardrobeSlots`). Tapping a finish there plays it on your fighter.

## Adding one

1. Its item in `journey.ts` (`KEEPER_KNOCKOUT`), with a migration for its row
   in `arena_shop_items` and its words in six languages.
2. Its words in `i18n/areas/story/` and its recordings named `story-finish-*`,
   so the iPhone app leaves them out with the story's while Story mode is off.
3. Its drawing, a file of its own in `skins/knockout/` listed in
   `skins/knockout-fx.ts`: a pure function of time, plain
   Graphics calls only (no texture, no glow sprite), so a fight makes nothing
   and the Wardrobe and the tiles draw the same picture.
   Its tile has no fighter: `over` puts a cloth doll there, lying or sat up
   (`skins/knockout/stand-in.ts`), and `reach` frames all it draws (the unit
   test fails on anything cut).
4. Its sounds: a recording in `sounds/` with its row in `CREDITS.md`, its line
   in `sounds/files/knockout.ts` and its levels beside it, and a recipe in
   `knockout-sounds.ts`. `tests/visual/finish-sounds.spec.ts` holds them at
   their recipe's level and under the knockout's own hit. They play in the
   skills' lane of the mix, so the ultimate that wins a round never holds
   them down ([audio/game-sounds.md](audio/game-sounds.md), "Ducking"). A match loads the
   ones its players wear behind its loading screen (`matchSounds`).
5. Its place in its chapter's 24-star chest: one line in the chapter's file
   (`packages/shared/src/story/chapters/`; see chapter 1's). Chapters 2 to 7
   have none yet; whoever writes the chapter adds its line to that chest's
   `items`, with `since` as the other items there:

   | Chapter | Line                                              |
   | ------- | ------------------------------------------------- |
   | 2       | `{ id: KEEPER_KNOCKOUT.tidelotl.id, since: 1 }`   |
   | 3       | `{ id: KEEPER_KNOCKOUT.inkpurr.id, since: 1 }`    |
   | 4       | `{ id: KEEPER_KNOCKOUT.snoozaku.id, since: 1 }`   |
   | 5       | `{ id: KEEPER_KNOCKOUT.prismell.id, since: 1 }`   |
   | 6       | `{ id: KEEPER_KNOCKOUT.lumiwick.id, since: 1 }`   |
   | 7       | `{ id: KEEPER_KNOCKOUT.stormTwins.id, since: 1 }` |

6. Clips: `scripts/finish-video/` (README there). Look at them frame by frame,
   zoomed.

## Is the fallen fighter on your screen?

`scripts/finish-video/ko-in-view.ts` measures it with bot duels; the numbers
are in [knockout-pause.md](knockout-pause.md). The fallen player always sees
it: their own camera is on them.

## To repaint

These small drawings of the bosses live in the finishes' own files, not read
from the bosses' art. Once the bosses' new look is approved, redraw them to
match:

- Inkpurr's three copies: `skins/knockout/copycat-splat.ts`.
- The Storm Twins: `skins/knockout/bad-hair-day.ts`.
- Lumiwick: `skins/knockout/lights-out.ts`.

A paw or hand in a finish is a round mitten, never one digit held up or
pointed: at phone size that reads as a rude finger.
