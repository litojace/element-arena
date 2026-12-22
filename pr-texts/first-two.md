**Title:** Knockout finishes: the slot, Woolly Boulder and Royal Bubble

A new kind of cosmetic, won in Story mode: knock an opponent out and about a second plays over them in the style of a chapter's Keeper. Everyone in the match sees it. Looks only, no power. The owner approved these two, picture and sound, on 22 Dec (passed on by the coordinating session).

**Story mode stays off, so nobody can see, own or equip one yet.**

**Clips from the game:** [claude/knockout-finishes-pictures](https://github.com/litojace/element-arena/tree/claude/knockout-finishes-pictures)

## What changes

- **Woolly Boulder** (Cragmuff): in chapter 1's 24-star chest, beside Trail's End. **Royal Bubble** (Tidelotl): waits for chapter 2.
- **When it plays:** the full show when the knockout ends the round, a small one on the ground while others still fight. None in raids, the Spire or story stages.
- **Fair:** it delays, hides and changes nothing in the fight, and is over within the 1.1 s before the next screen (#1558).
- **Lighter** on Low graphics and with Reduce motion.
- **The slot:** `knockout`, equipped and previewed in the Wardrobe and on the prize card, sent to everyone in the match.
- **Sounds:** recordings with their licenses in `sounds/CREDITS.md`.

## Story mode off, and the App Store's 1.0

- With Story mode off: no slot in the Wardrobe, the story routes answer 404, equipping is refused, and the shop rows are inactive at price 0.
- The 1.0 client (1957671) against this server: 5 of 5 tests passed, then the duel ones three times each (9 passed).

## Migration

`20261222130000_knockout_finishes.sql`, run twice on an empty database without harm.

## Design check

- **Colours and buttons (rules 2 and 3):** no new button and no new colour in the interface; the Wardrobe's row uses the look of the rows beside it.
- **Ink boxes:** none added.
- **Six languages:** names and lines in all six, looked at in the Wardrobe.
- **Looked at:** each finish frame by frame, over several champions and wide skins, at the court's edge, against a wall, in four-player, on Low and with Reduce motion.
- **README:** no change, since players can't see it yet.

## Checks

- Main at 017f681 (#1558 in) merged in. Unit and integration: 8,237 passed, 1 skipped, 1 failed: the story trail's fingerprint, since painted again (same picture; its 12 tests pass).
- On 3d4806b: `match-nothing-loads`, `finish-sounds`, `knockout-finish`, `knockout-pause`, `round-end-camera`, the Wardrobe and every story screen: 222 passed.
- `effect-budget` ran on the five's branch, which holds these two as well: within every limit.

**Lane: FULL** (a migration, the battle, shared rules, the harness, more than 25 files): merges on a green whole run with no main-red issue open. Then watch main and the migration's run.

Refs #320
