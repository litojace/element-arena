# Coin packs and the 2.0 Shop prices

The owner approved both on 25 December 2026 for version 2.0. Real-money prices
live in App Store Connect and Play Console only: the game never writes one.

## Old and new prices

Apps 1.0, 1.1 and 1.2 carry their own price list and stay on phones for a long
time. So the database holds two lists, and each player pays the one their app
shows. Nobody sees one price and pays another.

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
  server calls `arena_buy_item_at`. The database charges the 2.0 price and takes
  nothing if the price seen isn't the price now (today's deal ended, a set's
  piece bought on another phone); the Shop then loads again. An app that sends
  no price is a 1.x one: the server calls `arena_buy_item`, which charges the
  1.x list as before.
- **One body:** both go through `arena_buy_checked`
  (`20261226120000_shop_price_lists.sql`), so sets, today's deal, a Mythical's
  shards, admin test purchases and collection rewards work the same in both.
- **A new item** is seeded at its 1.x price (`scripts/shop-seed.ts`);
  `arena_new_price` reads its 2.0 price off that, with no extra step. An item
  whose 1.x price isn't in the table can't be bought by 2.0.
- **What stops a 2.0 player from paying the old price:** the client always
  sends the price and has no fallback. Somebody still on a 1.x app pays the
  1.x list until it is retired; that is the point of the old list.

### Retiring the 1.x list

When few players are left on 1.x (`arena_buy_item` calls in the server's log
and the App Store's version share), one migration makes `arena_buy_item` refuse
with "Update the game to shop", and a later change drops it,
`SHOP_PRICES_1X` and the `price` optional in `shopBuySchema`.
