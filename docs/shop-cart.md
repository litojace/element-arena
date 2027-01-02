# The Shop's cart

Owner, 1 Jan 2027 (for 2.0): trying something on put it in the cart, which was
"khá bất tiện và dễ nhầm lẫn". Now trying on and buying are apart. The cart is
the player's own list: a thing goes in only when they press its cart, and stays
as long as they like.

## Where things are

| Job                                          | File                           |
| -------------------------------------------- | ------------------------------ |
| The list's rules (add, take out, put back)   | `screens/cart/cart-list.ts`    |
| Keeping it on the device, one per account    | `screens/cart/cart-store.ts`   |
| What may go in, lines, set prices, the total | `screens/cart/cart-bill.ts`    |
| The cart button on a card and in the bar     | `screens/cart/cart-toggle.ts`  |
| The head's button, the rows, the cart's bar  | `screens/cart/cart-view.ts`    |
| What a press does, Buy all                   | `screens/cart/cart-control.ts` |
| Its look                                     | `themes/poster/shop-cart*.css` |
| Pictures the owner looked at                 | `docs/shop-cart/`              |

## The rules

1. **Trying on never touches the cart; the cart never changes what you wear.**
2. **What has a cart button:** everything sold for coins now that you don't
   own: skins, auras, frames, entrances, victories, pet skins and sets. Not
   Mythicals (Void Shards), rewards, locked things, pet rentals, and never
   anything for real money.
3. **Its two states differ in shape and color:** a bare cart with a plus (out),
   a cream block with a cart and a check (in). It presses without trying on.
4. **The count is the only thing shown outside the cart.** No total, no mark on
   the Lobby's rail, no reminder, no timer.
5. **Ids only are kept, never prices.** Prices are read live, and the server
   still refuses a price that isn't the one shown. Newest first, 60 at most;
   ids nobody knows are dropped; it works, for the visit, without storage.
6. **What becomes yours leaves the cart.** What is no longer sold stays,
   grayed, says so, and isn't in the total.
7. **A set and its own piece are never both paid for:** the piece says "comes
   with" the set and has no price. When every piece you lack of a set is in the
   cart and the set is cheaper, a saving line says so and Buy all buys the set.
8. **Buy all** asks once (lines, total, what is left), then buys line by line.
   If one fails, what was bought is yours and leaves the cart, the rest stays,
   and the message says both. A second press while it runs does nothing.

## The bar

Gold is on one button only. With enough coins it is BUY ALL, and BUY for the
chosen row is plain. With too few, BUY ALL is off and says how many are
missing, and the chosen row's BUY is gold if the purse covers it. With no row
chosen and too few coins: Earn coins, and BUY ALL off.

## Undo stands in the list

Removing is at once. Undo takes the removed row's place, rather than the
toast: a toast has no buttons, is gone in 4.5 seconds and sits outside the
dialog, where a keyboard or a screen reader can't reach it. It stays until the
next thing done in the cart. Emptying the whole cart asks first (danger).

## The path, thought through

- **A new player with 300 coins:** can put anything in; BUY ALL says what is
  missing. Nothing pushes them to earn or pay.
- **A veteran with ten things for three fighters:** one list; a row pressed
  puts that fighter on the stage wearing it.
- **Someone who tries on thirty skins:** the cart is still empty.
- **Opening the cart** with something picked that is in it: its row is chosen.
  Any tab, or the cart again, leaves it.
- **The Plaza's Shop** is the same screen with the same cart. The Wardrobe has
  no cart button.
- **Accounts:** each has its own list on the device, a guest too. A guest who
  saves the account keeps the same account id, so the list stays. Signing in
  to another account shows that account's list.
- **The price changes while the cart is open:** the next draw shows the new
  one; an order at the old one is refused and nothing is charged.
- **Another device** doesn't have the list: `cart-store.ts` is the one place to
  change if it is to follow the account.

## Beside the coin tab

Where coin packs are sold the head has a sixth tab (docs/coin-packs.md). The
cart keeps its one place on every tab, that one included, and every tab, the
cart with a two-digit count and the × stand in one row with no sideways scroll,
in six languages from 667 px up (`tests/visual/shop-head.spec.ts`, packs on and
off). Where the row is short the coin tab shows its coin alone; Japanese calls
Collections 「セット」, as Vietnamese says "Set".

- Packs have no cart button: nothing for real money goes in the cart.
- Too few coins: the cart follows the rule every item has
  (`iap/coin-tab.ts`, `shortActions`). Nothing chosen: _Earn coins_, and _Buy
  coins_ with what is missing in the place of the Buy all that can't be
  pressed. A line the coins reach keeps its gold Buy. Where packs aren't sold,
  Buy all stays and says what is missing.
- Back from the coin tab, the cart is as it was: its lines, the one chosen, how
  far it was scrolled.

## Prices that change

Every price is read live. What Buy and Buy all ask the server for is the price
in the question the player said yes to; if it has changed by then the server
refuses, nothing is bought and the thing stays in the cart at its new price
(`tests/integration/shop-cart.test.ts`). Pet skins have one fixed price, and the
server's route for them takes no price to compare.
