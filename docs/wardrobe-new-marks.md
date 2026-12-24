# The Wardrobe's NEW marks

An item that has just come into a player's Wardrobe says **New** on its tile
until the player taps it (owner, 24 Dec 2026, for version 2.0). It holds for
every kind of item the Wardrobe shows (skins, auras, entrances, victories,
frames, pets and their skins), however it came: Shop, raid, Spire, level,
season, missions, party, story, gift, mail or the Founder Pack.

## What clears a mark

- Tapping the item, which puts it on the stage.
- Putting it on from a reward (Equip, Equip all).

Opening the Wardrobe, changing tab or slot, and scrolling clear nothing, and
no mark runs out by date. The frame the Frame slot picks by itself doesn't
count as a tap.

## What the player sees

| Where                                                                      | Mark                                       |
| -------------------------------------------------------------------------- | ------------------------------------------ |
| The item's tile; an adopted pet's card                                     | The word New, on the tile's top edge       |
| The Lobby's Wardrobe button, the tabs, slots, fighters and pets on the way | The violet square with a ✦, as stickers do |

- A mark on the way goes when nothing new is left under it.
- New items come right after Original or None. A tapped item keeps its place
  until the screen is opened again, so nothing moves under the finger.
- A mark that goes stays in the markup as `is-gone` and fades.
- The Shop's own New (an arrival of the last 14 days,
  [shop-new-items.md](shop-new-items.md)) is another thing: it shows only in
  the Shop, this one only in the Wardrobe.
- Titles and sticker packs aren't in the Wardrobe, so they get no mark.

## Where it is kept

In the database, so it follows the account to another device:
`arena_wardrobe_marks`, one row a player
(`supabase/migrations/20261224220000_wardrobe_new_marks.sql`), with `since`
(when their marks began) and `seen` (the items looked at after that). What a
player owns is read from where it is already kept; nothing is copied.

- **Marks begin at a player's first visit with an app that shows them.**
  Everything they own by then counts as seen, and so do a new account's
  starting items. An item won between the release and that first visit gets
  no mark.
- Raid rewards have no date, so the ones already earned are written down as
  seen when the marks begin.
- An item that leaves the Wardrobe and comes back later is new again.
- The table is closed; players reach it only through `arena_wardrobe_new()`
  and `arena_wardrobe_seen(items)`, which act on their own row. Deleting the
  account deletes the row.
- Apps 1.0 and 1.1 never call these, and no answer they read has changed.

## The parts

| Part                                             | Job                                                     |
| ------------------------------------------------ | ------------------------------------------------------- |
| `packages/shared/src/wardrobe.ts`                | The two answers' schemas                                |
| `apps/server/src/wardrobe/routes.ts`             | `GET /api/wardrobe/new`, `POST /api/wardrobe/seen`      |
| `apps/client/src/wardrobe/new-items.ts`          | The list on the device, and the looks waiting to go out |
| `apps/client/src/wardrobe/item-place.ts`         | Which tab, slot, fighter or pet an item is under        |
| `apps/client/src/wardrobe/new-marks.ts`          | The marks' markup, and new items first                  |
| `apps/client/src/app/wardrobe-new-wiring.ts`     | The list's place in the app: account, Lobby, Wardrobe   |
| `apps/client/src/themes/poster/wardrobe-new.css` | Where each mark sits, and its fade                      |

A tap clears the mark at once and never waits for the network. Taps go out
together, 1.5 seconds after the first, or as the app goes to the background.
They are kept on the device until the server has them, so a failed send
neither brings a mark back nor loses the tap: the next visit sends it again.

A new kind of item needs its place in `item-place.ts` and, if it isn't in
`arena_owned_items`, its table in `arena_wardrobe_items`.

Tests: `tests/integration/wardrobe-new-marks.test.ts` (database),
`tests/integration/wardrobe-new-routes.test.ts`,
`tests/unit/wardrobe-new-items.test.ts`, `tests/visual/wardrobe-new.spec.ts`.
