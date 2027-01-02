# The NEW marks

A thing a player has just received says **New** on its own tile until they
tap it (owner, 24 Dec 2026, for version 2.0): anything they can pick, wear or
use, wherever its picker is, however it came (Shop, raid, Spire, level,
season, missions, party, story, gift, mail, the Founder Pack).

![The marks in the Lobby, the Wardrobe and the titles, and on an Epic, a Legendary and a Mythical tile](new-marks/marks.webp)

![The same in Spanish and Vietnamese at 667x375](new-marks/marks-es-vi.webp)

## Which pickers

| Picker                      | Marked | Why                                                                    |
| --------------------------- | ------ | ---------------------------------------------------------------------- |
| Wardrobe, Outfit            | Yes    | Skins, auras, entrances, victories, frames                             |
| Wardrobe, My Pets           | Yes    | An adopted pet's card, and its skins                                   |
| Titles on the player card   | Yes    | Granted one by one                                                     |
| Lobby dens                  | Yes    | Bought, or opened by a level; never the free three                     |
| The chat's stickers         | Yes    | A pack is one thing: a tap on any of its four stickers is a look at it |
| Avatars, the Plaza's emotes | No     | Everyone has all of them from the start                                |
| Fighters                    | No     | Not received: every player has them                                    |
| A Mythical's stages         | No     | Steps of a skin already owned                                          |
| Coins, XP, shards, records  | No     | Nothing to pick: balances, achievements and history                    |

## What clears a mark

- Tapping the thing (an item goes on the stage, a title or den is put on, a
  sticker is sent or picked).
- Choosing it in a popup: Equip or Equip all on a reward, Buy on a den.

Opening a screen or the tray, changing tab or slot, and scrolling clear
nothing, and no mark runs out by date. What the game puts on by itself (a
title, a frame) still counts as not looked at.

## What the player sees

| Where                                                                                                        | Mark                                                            |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| The thing's own tile, card or chip                                                                           | The word New, ink on violet, always inside the top right corner |
| The way there: Lobby's Wardrobe button, player card and den icon; tabs, slots, fighters; chat's sticker chip | The violet square with a ✦                                      |
| The Wardrobe's fighters on a phone, a marked face past the row's end                                         | The same square at that end (`row-edges.ts`)                    |

- A mark on the way goes when nothing new is left under it.
- In the Wardrobe new items come right after Original or None, and a tapped
  one keeps its place until the screen is opened again. Titles, dens and
  stickers keep their own order, which players know.
- A mark that goes stays in place as `is-gone` and fades.
- The Shop's own New (an arrival of the last 14 days,
  [shop-new-items.md](shop-new-items.md)) is another thing: it shows only in
  the Shop, this one never there.
- A sticker pack still hidden from its owner (docs/story-stickers.md, "A pack
  that keeps a secret") is marked once it shows, and nothing tells of it
  before.

## The sale mark

"−20%" on the way to a sale in the Shop (owner, 2 Jan 2027: "shop ... cũng nên
có indicator để báo những lúc có sale"; `new-marks/sale-mark.ts`, drawn in
`themes/poster/badges.css`). There is a deal every day, so a mark that was
always on would soon say nothing:

- **On the Lobby's Shop button** (and the Shop's tab beside an open Wardrobe
  over the Plaza) while today's deal is one this player hasn't seen and
  doesn't own. It goes when the Shop is opened, and the next day's brings it
  back.
- **On the Shop's Today tab** until that tab has been open. The Shop opens on
  it, so this shows only to who came in by another tab.
- **A word, not a square,** in the red of the Shop's own sale tags: a red
  count is somebody waiting, a violet ✦ is something new, "−20%" is a sale.
  It fades in and out and never pings.
- **Clear of every word and icon,** in all six languages
  (`tests/visual/sale-mark.spec.ts`): past the icon's corner on a phone's rail,
  after the word on a desktop's, in the free strip over the Today tab and over
  a phone's Plaza column. Nothing moves when it goes.
- **One mark only:** where New waits on the same tab, the sale goes first.
- **Never on the balance or the "+"** beside it: a discount there would read
  as one on coin packs.
- **Never for a Mythical,** whose Void Shards are not lowered.
- Seen is kept on the device, per account or guest (`ea-sale-seen:…`).
- Another kind of sale is one more line in `sales()`, with its own number;
  the biggest is the one shown.

![The sale mark beside the others, in Vietnamese](shop-sale/1-dau-giam-gia.webp)

## Where it is kept

In the database, so it follows the account to another device:
`arena_new_marks`, one row a player
(`supabase/migrations/20261227100000_new_marks.sql`), with `since`
(when their marks began) and `seen` (the items looked at after that). What a
player owns is read from where it is already kept; nothing is copied.

- **Marks begin at a player's first visit with an app that shows them.**
  Everything they own by then counts as seen, and so do a new account's
  starting items. An item won between the release and that first visit gets
  no mark.
- Raid rewards and dens opened by a level have no date, so the ones there
  already are written down as seen when the marks begin.
- Titles had no date: `arena_player_titles.granted_at` is empty for those
  from before (seen) and fills itself for every new grant. A grant names only
  the player and the title, which a test checks for every function that gives
  one.
- A thing that leaves and comes back later (refunded and bought again, lost
  and won again) is new again.
- A look at something the player doesn't have is ignored, and a call takes at
  most 200 ids, so the row can't be filled with junk.
- The table is closed; players reach it only through `arena_new_items()`
  and `arena_new_items_seen(items)`, which act on their own row. Deleting the
  account deletes the row.
- Apps 1.0 and 1.1 never call these, and no answer they read has changed.

## The parts

| Part                                          | Job                                                                  |
| --------------------------------------------- | -------------------------------------------------------------------- |
| `packages/shared/src/new-marks.ts`            | The two answers' schemas                                             |
| `apps/server/src/new-marks/routes.ts`         | `GET /api/new-items`, `POST /api/new-items/seen`                     |
| `apps/client/src/new-marks/new-items.ts`      | The list on the device, and the looks waiting to go out              |
| `apps/client/src/new-marks/item-place.ts`     | Which picker a thing is in, and where there                          |
| `apps/client/src/new-marks/marks.ts`          | The marks' markup for screens drawn from markup, and new items first |
| `apps/client/src/new-marks/live-marks.ts`     | The same marks on controls that stay in the page                     |
| `apps/client/src/new-marks/row-edges.ts`      | The sign for a mark past a sideways row's end                        |
| `apps/client/src/app/new-marks-wiring.ts`     | The list's place in the app: account, Lobby, screens                 |
| `apps/client/src/themes/poster/new-marks.css` | Where each mark sits, and its fade                                   |

A tap clears the mark at once and never waits for the network. Taps go out
together, 1.5 seconds after the first, or as the app goes to the background.
They are kept on the device until the server has them, so a failed send
neither brings a mark back nor loses the tap: the next visit sends it again.

A new kind of item needs its place in `item-place.ts` and, if it isn't in
`arena_owned_items`, its table in `arena_new_marks_received`.

Tests: `tests/integration/new-marks.test.ts` (database),
`tests/integration/new-marks-routes.test.ts`,
`tests/unit/new-marks.test.ts`, `tests/visual/new-marks.spec.ts`
(Wardrobe), `tests/visual/new-marks-pickers.spec.ts` (titles, dens),
`tests/visual/secret-stickers.spec.ts` (stickers).
