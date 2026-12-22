# Knockout finishes

A knockout finish is a cosmetic only Story mode gives (owner, 21 Dec 2026):
when you knock an opponent out, about a second plays over them in the style
of a chapter's Keeper. Everyone in the match sees it. Looks only: no power,
never sold in the Shop.

| Finish                | Keeper   | Where it comes from      | What plays                                                                      |
| --------------------- | -------- | ------------------------ | ------------------------------------------------------------------------------- |
| Woolly Boulder finish | Cragmuff | Chapter 1, 24-star chest | A woolly boulder drops with a thud, bursts, and leaves them lying in its fluff  |
| Royal Bubble finish   | Tidelotl | Chapter 2 (not out yet)  | A bubble closes round them, lifts them a hand high under a tiny crown, and pops |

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
break between rounds and the results come in when they always did, on the
knockout itself: with upgrades to pick, the break dims the court and its cards
cover the middle, and the results cover it whole.

- **Low graphics:** fewer pieces (`rich` false).
- **Reduce motion:** one held picture that fades in and out.
- **Older apps** don't know the slot: the server sends the worn finish in
  `raidLook`, which they read slot by slot, so they show nothing.

## The slot

`knockout` is a slot like `entrance` and `victory` (`raid.ts` `RAID_SLOTS`),
saved by migration `20261222130000_knockout_finishes.sql`. The Wardrobe shows
it once you own a finish, and to everyone once Story mode is out
(`wardrobeSlots`). Tapping a finish there plays it on your fighter.

## Adding one

1. Its item in `journey.ts` (`KEEPER_KNOCKOUT`), with a migration for its row
   in `arena_shop_items` and its words in six languages.
2. Its drawing in `skins/knockout-fx.ts`: a pure function of time, plain
   Graphics calls only (no texture, no glow sprite), so a fight makes nothing
   and the Wardrobe and the tiles draw the same picture.
3. Its sounds: a recording in `sounds/` with its row in `CREDITS.md`, and a
   recipe in `knockout-sounds.ts`. `tests/visual/finish-sounds.spec.ts` holds
   them at their recipe's level and under the knockout's own hit.
4. Its place in a chapter's chest.
5. Clips: `scripts/finish-video/` (README there). Look at them frame by frame,
   zoomed.

## Is the fallen fighter on your screen?

`scripts/finish-video/ko-in-view.ts` plays bot duels on the real courts with
the game's follow camera on the winner, at 844×390 (22 Dec 2026, the
human-like bot):

| Duels                                              | Rounds a knockout ended | On screen | On screen, clear of the touch controls |
| -------------------------------------------------- | ----------------------: | --------: | -------------------------------------: |
| Every pairing                                      |                     614 |       87% |                                    71% |
| Long range against long range (basic reaches 600+) |                     518 |       63% |                                    25% |

The fallen player always sees it: their own camera is on them.
