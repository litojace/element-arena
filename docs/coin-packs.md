# Coin packs and the 2.0 Shop prices

The owner approved both on 25 December 2026 for version 2.0. Real-money prices
live in App Store Connect and Play Console only: the game never writes one.

## Old and new prices

Apps 1.0, 1.1 and 1.2 carry their own price list and stay on phones for a long
time. So the database holds two lists, and each player pays the one their app
shows. Nobody sees one price and pays another. Version 2.0 carries both lists
and changes from the old to the new one at a moment the server knows (below).

| Piece                                    | 1.x                   | 2.0                   |
| ---------------------------------------- | --------------------- | --------------------- |
| Champion skin (common, rare, epic, leg.) | 500 1,500 3,500 5,500 | 500 1,700 4,000 6,000 |
| Aura (standard, premium, showcase)       | 900 1,440 2,250       | 1,000 1,700 2,700     |
| Entrance                                 | 1,000 1,600 2,500     | 1,200 1,900 3,000     |
| Victory                                  | 1,800 2,880 4,500     | 2,100 3,400 5,400     |
| Frame                                    | 800 1,280 2,000       | 900 1,400 2,200       |

Pets, set and daily-deal discounts (20%), Void Shards and every reward stay as
they were.

- **The numbers live in one place:** `packages/shared/src/shop-prices.ts`
  (`SHOP_PRICES`, `SHOP_PRICES_1X`). `tests/integration/shop-price-lists.test.ts`
  holds the database to both lists, for every piece and every set.
- **How an app says which list it shows:** a 2.0 client sends the price the
  player saw with each purchase (`POST /api/shop/buy { item, price }`), and the
  server calls `arena_buy_item_at` with it and with whether the new prices have
  started. The database takes nothing if the price seen isn't the price now
  (the new prices started, today's deal ended, a set's piece bought on another
  phone); the Shop then says so, loads again and shows the new price. An app that sends
  no price is a 1.x one: the server calls `arena_buy_item`, which charges the
  1.x list as before.
- **One body:** both go through `arena_buy_checked`
  (`20261227120000_shop_price_lists.sql`), so sets, today's deal, a Mythical's
  shards, admin test purchases and collection rewards work the same in both.
- **A new item** is seeded at its 1.x price (`scripts/shop-seed.ts`);
  `arena_new_price` reads its 2.0 price off that, with no extra step. An item
  whose 1.x price isn't in the table can't be bought by 2.0.
- **What stops a 2.0 player from paying the old price:** the client always
  sends the price and has no fallback. Somebody still on a 1.x app pays the
  1.x list until it is retired; that is the point of the old list.

### The day the new prices start

`SHOP_PRICES_FROM` on the Render web service (`apps/server/src/shop/price-start.ts`),
the owner's to set, the same for everybody on 2.0 and the website:

| Value                                               | What 2.0 shows and pays                      |
| --------------------------------------------------- | -------------------------------------------- |
| missing, `off`                                      | the 1.x list                                 |
| a moment with its zone, `2027-01-15T10:00:00-08:00` | the 1.x list before it, the 2.0 list from it |
| `on`                                                | the 2.0 list, at once                        |
| anything else                                       | the 1.x list, and a `problem` in the log     |

- **Told to the client** as `newPricesFrom` in every answer that carries the
  player's shop state (`withPriceStart`). Apps 1.x never look at it.
- **Shown** through `pricesNow` (`apps/client/src/screens/price-list.ts`), read
  live by the server's clock. An open Shop redraws itself at the moment.
- **Charged** by the server's clock and the database. A purchase begun at the
  old price is refused, never charged more: the player sees "That price has
  changed", then the new price, and decides again. A moment that is moved, or
  `on`, works the same way for a Shop that hadn't heard of it.
- Changing the variable restarts the server, so set a moment ahead of the day
  rather than `on` on the day itself.

`tests/integration/shop-price-start.test.ts` buys through the real routes and
database before, at and after the moment, and as an app 1.x;
`tests/unit/price-list.test.ts` has the setting and the clock, and
`tests/visual/shop-price-start.spec.ts` the open Shop.

### Retiring the 1.x list

When few players are left on 1.x (`arena_buy_item` calls in the server's log
and the App Store's version share), one migration makes `arena_buy_item` refuse
with "Update the game to shop", and a later change drops it,
`SHOP_PRICES_1X` and the `price` optional in `shopBuySchema`. By then the new
prices have started; `SHOP_PRICES_FROM` and `price-start.ts` go with it.

## The packs

Five consumables, bought as often as a player likes. No random boxes, no
countdown, no first-purchase bonus. `COIN_PACKS` in
`packages/shared/src/coin-packs.ts`, and the same numbers in the database's
`arena_iap_coin_packs` (tested against each other):

| Product id                          | US price |   Base |   Bonus |  Coins | Coins a dollar |
| ----------------------------------- | -------: | -----: | ------: | -----: | -------------: |
| `com.litojace.elementarena.coins.1` |    $1.99 |  2,200 |       – |  2,200 |          1,100 |
| `com.litojace.elementarena.coins.2` |    $4.99 |  5,500 |    +300 |  5,800 |          1,160 |
| `com.litojace.elementarena.coins.3` |    $9.99 | 11,000 |  +1,000 | 12,000 |          1,200 |
| `com.litojace.elementarena.coins.4` |   $19.99 | 22,000 |  +6,000 | 28,000 |          1,400 |
| `com.litojace.elementarena.coins.5` |   $49.99 | 55,000 | +25,000 | 80,000 |          1,600 |

The base is what the same money buys at the smallest pack's rate, 1,100 coins a
dollar on whole dollars; the bonus is what the bigger pack adds. It is always
there, not a sale (`tests/unit/coin-packs.test.ts`). The owner set these
amounts on 1 January 2027 (migration `20270101120000`), with $9.99 at 12,000
coins like the Founder pack; the prices stayed. No pack had ever been on sale,
so the product ids stayed too.

Once a pack has been sold, a new amount needs a new product id: a purchase on
its way then still pays what its buyer saw.

### How a purchase is credited

1. The app asks `GET /api/coin-packs`: on sale or not, what each pack pays,
   and the account token (the same one the Founder pack uses). Apps 1.x never
   ask, so they never show a pack.
2. The store sells. The purchase carries the account token.
3. The app sends the receipt to `POST /api/coin-packs/apple` (or `/google`).
   The server checks it with the store, and `arena_iap_coins_credit` pays the
   token's owner once per store transaction, whatever its quantity. Apple's
   notification (`ONE_TIME_CHARGE`) does the same when the app closed first.
4. A 200 means dealt with, and only then does the app finish the transaction:
   `credited`, `other` (the coins went to the game account that bought them)
   or `refunded`. Google Play purchases are consumed by the server after the
   credit. Anything else stays unfinished and is sent again at the next start.

In the app (`apps/client/src/iap/`): `store-plugin.ts` talks to the store,
`store-server.ts` sends a receipt, `coin-purchase.ts` holds the state and the
order above, `shop-store.ts` joins it to the Shop. A 202 (Ask to Buy, a payment
still clearing) says "waiting"; any error says the purchase is safe and keeps
it. `accounts.ts` sends what is left at each sign-in and forgets the last
player's state at sign-out.

Guests save their account first (they get no token). Bought coins never
expire. Ledger reasons are `iap-coins`, `iap-coins-refund` and
`iap-coins-restored`: economy reviews leave out every reason that starts with
`iap-`.

### Refunds

- `REFUND` / `REVOKE` (and Google's voided purchases, read every hour) take
  back **bought coins only**, up to the size of the pack. Coins earned by
  playing always stay. A wallet never goes below zero; the rest is kept as
  `clawback_due`. The Founder pack's coins follow the same rule.
- **Bought or earned** is read from `arena_coin_ledger` at the moment of the
  refund (`arena_bought_coins`, migration `20261227140000`), line by line, with
  earned coins spent first. Reasons that start with `iap-` are bought; every
  other coin is earned, an administrator's included. Nothing is marked in the
  wallet and nothing is shown to the player.
- **The coin ledger is never pruned.** A missing line makes the two impossible
  to tell apart for its player. No job cleans it today;
  `tests/integration/bought-coins.test.ts` fails on a migration that would.
- If a player's ledger doesn't add up to the balance, the balance alone decides
  (earned coins may go too) and the server's `arena-iap` line says
  `ledgerOff: true` with the store's transaction id. Look that purchase up in
  `arena_iap_coin_purchases` or `arena_iap_purchases`, and mend the balance or
  the ledger.
- **Nothing collects what is owed.** Coins earned after it are never taken for
  it, and a later pack isn't either: its button names the coins it pays, and a
  buyer gets exactly those. It is on record if somebody ever makes a habit of it.
- A refund that arrives before the credit is remembered, so the receipt pays
  nothing later.
- `REFUND_REVERSED` gives back what the refund took and clears the rest.
- `CONSUMPTION_REQUEST` is only logged: answering it needs the player's
  consent to share their usage with Apple.

All of Apple's notifications come to the one address App Store Connect has for
the app, `/api/founder/apple/notifications`; the server sends each to its own
product.

### The switch

`COIN_PACKS_ENABLED=on` on the Render web service puts them on sale. It is off
by default and apart from the Founder pack's. Purchases already paid for are
credited while it is off.

The day itself, in order: [coin-packs-launch-day.md](coin-packs-launch-day.md).
The products in App Store Connect:
[coin-packs-owner-steps.md](coin-packs-owner-steps.md).

### The screen

A window of their own, **Get coins** ("Nạp xu" in Vietnamese, the owner's
word), apart from everything bought with coins: `iap/coin-panel.ts`, styled in
`themes/poster/coin-panel.css`. It had been the Shop's last tab; the owner moved
its way in to a round "+" beside the coins (1 Jan 2027: "dời chỗ nạp lên thành 1
icon hình dấu cộng tròn kế bên chỗ coin"), so the Shop's head keeps its room.

- **The way in:** the "+" in the top bar (`iap/balance-button.ts`,
  `themes/poster/balance-button.css`), a button of its own right of the balance,
  on the Lobby, the Plaza and every screen under that bar. The balance keeps its
  one job, opening the Shop. Each has its own press area, the "+" a finger's
  44 px, side by side and never one over the other. It is quiet: no badge, no
  pulse, no dot. Where no pack is sold to this player there is no "+". So the
  game asks for the packs at sign-in, not only when the Shop opens.
- **A window, not a screen** (owner: "kích cỡ vừa phải hợp lý thôi nha, phía sau
  background vẫn hoạt động bình thường"): in the middle, as big as the packs
  need, over the Lobby, the Plaza, the Shop or any panel, which stay as they
  are and keep moving under a light dim.
- **The way back:** the ×, a tap outside, Escape or the phone's Back. Nothing
  under it is drawn again or scrolled, and the focus returns to what opened it
  (`ui/modal-window.ts`). While a purchase is under way a tap outside doesn't
  close it. It closes by itself when a match starts or the player signs out.
- Five tiles in one row, all in sight at once on every phone: the picture, the
  base in gold, the bonus on top of it as a green chip ("+500", no words;
  owner, 25 Dec 2026), and one gold button with **the store's
  own price**, written as the store writes it. No price in the client, no
  "best value", no crossed-out price, no countdown.
- The line over the packs says what coins are for, and that all they buy can be
  earned by playing. (True of what **coins** buy: Mythical skins take Void
  Shards, and the Founder pack's looks come with it alone.) What became of a
  purchase takes its place.
- **A guest** reads there that the account is saved first, beside the one gold
  button of the window, "Save account": it opens the player card on its email
  box, and closing the card leads back to the packs (going on to another screen
  doesn't). The prices stay gray, since they can't be pressed yet.
- A pack the store gives no price for isn't there; with none at all, neither
  is the window nor its "+". So the website and Android show nothing.
- On a tablet or a desktop the window stops at 880 px wide, picture, number and
  button a size up.
- **Too few coins:** the bar of an item, the cart and a pet's skin offers "Buy
  coins" beside "Earn coins", in the place of the Buy that can't be pressed
  (`iap/short-of-coins.ts`). It opens the window over that very item. Without packs on sale the bar is as it was.
- The Founder pack stays on Today, and isn't repeated here.

`tests/visual/coin-packs.spec.ts` and `tests/visual/coin-plus.spec.ts` hold all of
it, in six languages.

### The pictures

`pack-art/`: `kit.ts` (the pen, the light, the coins) and `stashes.ts` (one
drawing a pack, smallest first: a stuffed sock, a boba cup, a piggy bank, a
mine cart, an open vault; the owner's pick of two directions, 25 Dec 2026).

### Known limits

- TestFlight and App Review buy in Apple's sandbox against the production
  server, as for the Founder pack: those coins are free and real in the game.
  They are marked `Sandbox` in `arena_iap_coin_purchases`, and an account is
  credited at most 10 packs a Pacific day there. Past it the server refuses
  without recording anything, and the receipt pays another day. Real purchases
  have no limit.
- An account deleted between paying and the credit has no token any more: the
  receipt is refused and stays unfinished. The player asks the store for a
  refund.
- Multi-quantity purchases stay off in Play Console: Google's list of refunds
  leaves out partly refunded ones.

## Deleting an account

Coins go with the account, and no store restores them. So whoever bought a pack
that wasn't refunded (the coins may be spent by now) reads it on the form, above
the box where DELETE is typed, in a line of its own beside the Founder pack's:
"Coins you bought are deleted with your account and can't be restored or moved
to another one. Deleting your account doesn't refund a purchase: refunds go
through Apple."

- The player card asks `GET /api/account/purchases` when it opens
  (`packages/shared/src/account-purchases.ts`). The panels before the Lobby
  (suspended, the Terms) don't ask; there, or when the answer hasn't come, the
  server refuses the deletion once (409) with what was bought as its `code`, and
  the form then says it.
- Apps from before 2.0 can't say it, so the server doesn't refuse them for
  coins. A database that can't answer never stops a deletion either.
- The database's answer: `arena_iap_coins_bought` (migration 20270101140000).
