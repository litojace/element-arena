# Founder pack: App Store review screenshot and notes

Made 16 Dec 2026 from main at f82e342 (#1342 Founder cosmetics and #1359 6,000 coins both in it).

## Files

| File | Use |
| --- | --- |
| `founder-review-6.9in-2868x1320.png` | **The review screenshot** (iPhone 6.9" landscape). 956×440 viewport at DPR 3, RGB, no alpha. |
| `founder-review-6.5in-2688x1242.png` | The same at 6.5" (896×414 at DPR 3). |
| `extra-6.9in-preview-frame.png`, `extra-6.9in-preview-aura.png` | Optional: the card's own preview of the frame and the aura (they cover the price, so not the main shot). |

How they were made: the visual harness (fake server and fake StoreKit with price "$9.99", `window.__founder` enabled, signed-in account), English, the Dynamic Island inset (59 px each side), Lobby → Shop → Today, card scrolled so its header and both buttons show. Rendered at real device scale, never upscaled. `layoutProblems` reported none at both sizes. A throwaway spec, deleted; no code changed. FOUNDER_PACK_ENABLED was not touched in production or Render.

Shown in the card: "SUPPORTER PACK · ONE PER ACCOUNT", "FOUNDER PACK", "Back the game early and wear it forever.", 6,000 coins, Founder frame, Founder aura, the "FOUNDER" title, RESTORE PURCHASES, BUY $9.99. The left side is the Shop's try-on stage with the harness's test fighter and the name "TESTER", Lv 12, 2,340 coins (fake data).

## Apple type

**Non-Consumable.** The client buys it as `PURCHASE_TYPE.INAPP` (store-plugin.ts), offers Restore Purchases, and the server grants once per account and once per transaction (docs/founder-pack.md). `FOUNDER_PACK` in packages/shared/src/founder-pack.ts: productId `com.litojace.elementarena.founder`, coins 6000, `founder-frame`, `founder-aura`, title `Founder`.

## Review Notes (English, paste into the IAP's Review Notes)

```notes
The Founder Pack (com.litojace.elementarena.founder) is a Non-Consumable in-app purchase: one per account, bought once, never used up, and restorable.

WHAT IT GIVES
- 6,000 in-game coins, spent in the Shop (coins are also earned by playing).
- Founder frame: a portrait frame (Legendary).
- Founder aura: an aura worn around the player's fighter (Legendary).
- "Founder" title shown with the player's name.
The frame, aura and title are cosmetic and only available from this pack.

WHERE TO FIND IT (from launch)
1. Open the app and confirm a birth month and year (13 or older).
2. Tap "Log in" and sign in with the demo account in the Sign-In Information above. A guest pass cannot buy: purchases are tied to an account so they can't be lost, and a guest sees "Save your account first, so your pack can never get lost." instead of Buy.
3. In the Lobby, tap "Shop" on the left menu.
4. The Shop opens on the "Today" tab. The "Founder pack" card is at the top: "Supporter pack · one per account", what's inside, "Restore purchases" and a gold "Buy" button showing the App Store's price ($9.99 in the US storefront).
Tapping the frame, aura or title on the card opens a preview of it.

HOW TO TEST
1. Tap "Buy $9.99". The App Store purchase sheet opens; confirm with the reviewer's Sandbox Apple Account.
2. The app sends the signed transaction to our game server, which verifies it with Apple's signature chain (Sandbox transactions are accepted) and grants the pack to the signed-in account. Only after the server confirms is the transaction finished.
3. Result: the message "Founder pack unlocked! 6,000 coins just landed.", the coin balance at the top right rises by 6,000, and the card now reads "Yours! Thanks for backing the game." with no Buy button. The pack cannot be bought twice on the same account.
4. Restore: on another device (or after reinstalling), sign in to the same game account and tap "Restore purchases" on the card. A purchase that was already granted is never granted twice.

If the app closes during the purchase, the pack is delivered the next time the player signs in.

The pack is sold only in the iPhone/iPad app through Apple's In-App Purchase. The web version sells nothing, and there are no other purchases, ads or tracking.

The game needs an internet connection: the purchase is verified by our game server, which is running during review.
```

(2376 / 4,000 characters)

## For the owner (needs you)

- **Demo account**: the notes point to "the demo account in the Sign-In Information above" (App Review Information in App Store Connect). The owner enters its email and password there only, never in the repo (docs/app-store-listing.md section 6). It must be a normal email account, not a guest, and must **not** already own the pack.
- **The switch must be on for review.** The card shows only when the server says `enabled` (FOUNDER_PACK_ENABLED=on on Render) and the app has StoreKit. App Review uses the production server with Sandbox purchases (the server accepts Sandbox transactions: apps/server/src/iap/apple). With the switch off, the reviewer sees no card and the IAP gets rejected. docs/founder-pack.md says to turn it on last, after a sandbox purchase works end to end: so the order is sandbox test (TestFlight) → switch on → submit. Older app versions without the plugin never show the card (the client is bundled in the app).
- **The app-level Review Notes must change** in the same submission: docs/app-store-listing.md's notes say "There are no in-app purchases, ads or tracking." Suggested line: "The only in-app purchase is the Founder Pack (Non-Consumable, $9.99): Shop > Today. There are no ads or tracking." Also the listing doc's checklist "Price Free, ... no IAP".
- docs/founder-pack.md mentions an example size of 2796 × 1290; this shot follows the LEAD's ask (2868 × 1320, plus 2688 × 1242).

## Checked / not checked

Checked on main: every number and name in the notes against `FOUNDER_PACK`, the English strings in i18n/areas (shop, hub, welcome), the guest rule (server `canBuy = on && !owned && !account.guest`), Shop opens on Today (fitting-room-view.ts), Restore Purchases and recovery at sign-in (`recoverFounder`), Sandbox accepted by the Apple verifier, frame and aura previews labelled Legendary. Both PNGs opened and looked at box by box: nothing cut, price and coins readable.

Not checked: the launch order on a real iPhone (age gate before the sign-in screen is taken from docs/app-store-listing.md, not run here); the real StoreKit sheet and a Sandbox purchase on a device; that the real store price string reads exactly "$9.99" (the card shows StoreKit's localized string; the harness fakes it); whether every coin purchase in the Shop is cosmetic (the notes don't claim it).
