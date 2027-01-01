# The Founder pack

A real-money supporter pack (owner, 15 Dec 2026). **On sale in the
iPhone and iPad app since version 1.1** (24 Dec 2026): Apple approved the pack
and the version together that day, and `FOUNDER_PACK_ENABLED` is `on` on
Render since 1:31 AM PT. The website, the browser game and the
Android app sell none.

**Not sold in the 27 EU countries** since 25 Dec 2026 (PT): the owner took
them off the pack's Availability in App Store Connect ("148 of 175 countries
or regions selected"; trader status:
[app-store-listing.md](app-store-listing.md), section 4b). The app stays in
the EU stores. Apple gives the game no price for the pack there, so the Shop
shows no Founder card, only Restore Purchases (`founder-card.ts`).

| What         | Value                                                                  |
| ------------ | ---------------------------------------------------------------------- |
| Price        | $9.99 USD. The game shows the store's own localized price string.      |
| Type         | Non-consumable, once per account                                       |
| Product id   | `com.litojace.elementarena.founder` (the same in both stores)          |
| Contents     | 12,000 coins, the Founder frame, the Founder aura, the "Founder" title |
| Where to buy | The iPhone and iPad app. The Android app, the website and the PWA: no. |

The numbers and ids live in one place, `packages/shared/src/founder-pack.ts`
(`FOUNDER_PACK`); the migration, the server and the Shop read them from
there. The frame, aura and title art belong to the Founder cosmetics design
(a sibling session); this pack only refers to them by id. The ids
`founder-frame`, `founder-aura` and the title `Founder` are agreed with that
session (15 Dec); the owner picked frame A and aura A ("Keystone") and the
title name "Founder". Each piece in the card opens the item preview
(`apps/client/src/iap/founder-preview.ts`).

## How it works

1. **The Shop's Today tab** shows the Founder card when the server's switch
   is on and the app has a store: what is inside, a gold **Buy** with the
   store's price, and **Restore Purchases**. Its layout is "A · Spotlight"
   (owner's pick, 15 Dec): your fighter in the Founder frame on the Founder
   aura with the title's plate, 12,000 coins as one big gold number, the card
   in the Founder colour, and one slow platinum shine across it as it shows
   (none with Reduce motion); the options and the pictures as built are in
   [founder/card-redesign/](founder/card-redesign/). Guests see why they must save
   their account first (a guest login can't be recovered, so a purchase on
   it could be lost).
   **While the store gives no price** (the product isn't approved yet, no
   network) nothing can be sold, so there is no card: only a quiet
   **Restore Purchases** row at the foot of the tab. The app asks the store
   again each time the Shop opens and every 20 seconds while it is open, and
   the card comes by itself with the price (`founderOffer`,
   `watchFounderPrice` in `iap/founder-purchase.ts`). An owner sees "Yours!"
   either way.
   **App Store version 1.0** shows a dead "Price unavailable" button instead,
   so the server never tells it the pack is on sale: an app that hides the
   card without a price says so when it asks (`FOUNDER_STATUS_PATH`,
   `GET /api/founder?unpriced=hidden`), 1.0 asks the bare path and gets
   `enabled: false`. Its players see the pack once they update. The app and
   the server must both have this: build 1.1 from a commit that contains it.
2. **Buy** asks the server for the player's purchase token (a random UUID
   in `arena_iap_accounts`) and passes it to the store: Apple's
   `appAccountToken`, Google's `obfuscatedAccountId`. The store's receipt
   goes to the server, which checks it with the store and grants the pack to
   the token's owner, whoever is signed in when the receipt arrives.
3. **Only after the server's 200** does the app finish the store
   transaction. A purchase the server couldn't take yet stays unfinished and
   is sent again at the next sign-in (`recoverFounder`).
   A grant new to the account (the server's answer has `duplicate: false`)
   then opens the thank-you (owner, 16 Dec): the reward reveal's cards, all
   four at once (the coins, the frame, the aura, the title), with a gold
   Equip all beside Later (`iap/founder-celebration.ts`,
   `results/reward-pack.ts`). Equip all wears the frame and the aura
   (`/api/raids/equip`) and the title (`/api/account/title`). A restore or
   a resend the server had already counted shows none.
   **The store may tell the server first.** Apple's notification and the
   app's own receipt race, and the notification often wins (the first real
   purchase, 24 Dec: by 1.6 s). So to the app `duplicate: false` means "new
   to you", not "granted by this request": the server answers it once per
   purchase, to its buyer, however the pack was granted
   (`arena_iap_purchases.told_at`, `arena_iap_founder_tell`, migration
   `20261224212000_founder_told.sql`). It is kept in the database, so an Ask
   to Buy approved hours later and a redeploy work too. The grant itself is
   unchanged. Purchases from before that migration count as told. The
   `arena-iap` log line has both: `duplicate`, what the grant did, and
   `firstTold`, what the app heard.
4. **Once per account and once per transaction**: a resent receipt or a
   restore never pays twice, and a second purchase for an account that
   already owns the pack is recorded but grants nothing.
   **One store account, two game accounts** (TestFlight, 18 Dec): the pack
   is a non-consumable, so a store account that bought it once for game
   account A owns it for good. Tap Buy or Restore Purchases while signed in
   to game account B and the store hands back A's purchase, carrying A's
   token. It stays A's: the server never moves a purchase or its coins to
   whoever is signed in. The server passes the signed-in player as
   `caller` (`arena_iap_founder_grant`, migration
   `20261218180000_founder_grant_caller.sql`), which answers about B and
   adds `otherAccount: true`. The route then answers **409** with "This
   store account already bought the pack for another game account, so it
   lives there. Sign in to that one and tap Restore purchases." (in the
   player's language through `server.founder.otherAccount`). As for every
   4xx, the app finishes the store transaction and shows the words; it never
   says "unlocked" and never opens the thank-you. Apps built before this
   take the same path (in English). On Google the purchase is acknowledged
   before the 409, for its buyer. A's own resend or restore answers as
   before, and so does the grant's answer when there is no other account,
   so a server not yet updated still reads it.
5. **Refunds**: Apple's Server Notifications (`REFUND`, `REVOKE`) and
   Google Play's voided purchases list (read every hour) take the frame, aura
   and title back, and the coins that purchase was granted (12,000, or
   what it had got by then: `arena_iap_purchases.coins`), but only bought coins that are still
   there, never earned ones ([coin-packs.md](coin-packs.md), "Refunds"); the
   rest is kept as `clawback_due` on the purchase. Wallets never go below 0.
6. **Coins from the pack are not "coins earned"**: ledger reason
   `iap-founder` (refunds `iap-founder-refund`). No daily cap or reward
   statistic counts them (each sums its own reason); economy reviews leave
   out every reason starting `iap-`.
7. **Deleting the account** warns first, on the card and on the server (409
   without `purchasesLost: true`): the pack can't be restored to another
   account. The purchase record stays, without the player, for refunds and
   accounting.

Code: `apps/server/src/iap/` (routes, Apple and Google checks, the voided
list), `apps/client/src/iap/` (the store plugin, the purchase flow, the
card), `supabase/migrations/20261215120000_founder_pack.sql` and
`20261215160000_founder_pack_6000_coins.sql` (the grant at 6,000),
`20261218180000_founder_grant_caller.sql` (the answer to the signed-in
player) and `20270101130000_founder_12000_coins.sql` (the grant at 12,000). Tests:
`tests/integration/founder-pack.test.ts` (the database),
`tests/integration/founder-routes.test.ts` (the routes),
`tests/unit/founder-pack.test.ts`, `tests/unit/founder-price.test.ts`
(no price, one that comes later), `tests/visual/founder-pack.spec.ts`.

## From 6,000 to 12,000 coins

The owner raised the pack's coins on 1 January 2027, to start with version 2.0.
The price, the product id and the three cosmetics stayed. Everybody who bought
it at 6,000 gets the other 6,000 (`FOUNDER_TOP_UP`).

- **Who:** each real (`Production`) purchase that was granted 6,000 coins and
  isn't refunded. Sandbox purchases get none. One that arrives while the change
  goes live gets either 12,000 at once or 6,000 and the top-up, never neither
  and never both (migration `20270101130000`). New purchases queue behind the
  migration for about 3 seconds at most: each step that needs a whole table
  takes short tries.
- **Once:** the purchase itself holds it (`top_up`, `top_up_at`), and its
  `coins` become 12,000, so running it again finds nothing to pay. Its ledger
  line is `iap-founder-topup`, with the store's transaction. Should that line be
  there while the purchase still says 6,000, the purchase is left as it is and
  named in a database warning: nobody is paid twice, and nothing stops.
- **Refunds:** they read `coins`, so a refund after the top-up takes back up to
  12,000 bought coins, one before it up to 6,000, and a refunded purchase gets
  no top-up.
- **The thank-you:** one card of coins over the Lobby when nothing else is in
  front (`iap/founder-gift.ts`, `app/founder-gift-wiring.ts`), once per account:
  `GET /api/founder/gift` says what is still to show, `POST` to its `/seen`
  ends it (`top_up_told_at`). An answer that fails means no thank-you that day
  and nothing else: the game's start never waits for it. Somebody
  who never saw the pack's own welcome reads 12,000 there and gets no second
  panel.
- **Apps 1.0 to 1.2 work as before.** They draw the card from their own
  numbers, so it says 6,000 until the app is updated, and the buyer receives
  12,000: more than the card says, never less. The answers they read have not
  changed shape, and they never ask for the thank-you; it waits for 2.0.
- **The store's description** has the amount in it. The owner changes it after
  2.0 is on the server, never before, so nobody reads 12,000 and gets 6,000:
  [coin-packs-owner-steps.md](coin-packs-owner-steps.md), part 3.

Tests: `tests/integration/founder-top-up.test.ts` (old and new purchases,
sandbox, refunds before and after, run twice, one that arrives meanwhile),
`tests/unit/founder-gift.test.ts`, `tests/visual/founder-gift.spec.ts`.

## What the owner must do

These need the owner: they are accounts, money, secrets and settings
outside the repo. Nothing here was done by a session.

### Apple (App Store Connect)

1. ✅ **Paid Apps Agreement** (Active, as the owner reported on 21 Dec 2026):
   Business › Agreements, signed by the Account
   Holder, with **tax forms** and a **bank account**. Without it no In-App
   Purchase can be created or tested.
2. **Small Business Program**: apply at
   https://developer.apple.com/app-store/small-business-program/ for the 15%
   commission (instead of 30%). It applies from the fiscal month after
   approval, so apply **before** the pack goes on sale.
   The owner says they have enrolled (24 Dec 2026); whether Apple has approved
   it is not known.
3. **Create the product**: your app › Monetization › In-App Purchases › (+):
   - Type: **Non-Consumable**;
   - Reference Name: `Founder Pack`;
   - Product ID: `com.litojace.elementarena.founder` (it can never be
     changed or reused, even after deletion);
   - Price: **$9.99** (USD), availability as the app's, less the 27 EU
     countries (above);
   - Display Name and Description: the store text below, once approved;
   - **Review screenshot**: the Shop's Founder card in the app, at an iPhone
     screenshot size: `docs/founder/iap-review/founder-iap-2868x1320.png`
     (6.9") or `founder-iap-2688x1242.png` (6.5"), RGB PNG, English, $9.99.
     Retake them with
     `npx playwright test --config scripts/founder/playwright.config.ts scripts/founder/iap-review.spec.ts --trace off`
     (the pack on in the visual harness only, the price faked).
   - Review notes: where the card is (Lobby › Shop › Today) and a demo
     account that is signed in (not a guest).
4. **Submit it with a new app version (1.1).** Apple: the first
   non-consumable "must be submitted with a new app version". Until it is
   approved its status is **Prepare for Submission** ("created, but you
   haven't yet submitted it for review") and the App Store gives players no
   price. Someone with the Account Holder, Admin or App Manager role:
   1. Apps › TussleTails. Prepare version 1.1 and choose its build.
   2. In the sidebar under **Monetization**, click **In-App Purchases**,
      then **Founder Pack**.
   3. Click **Add for Review**. If asked, click **Create New Submission** or
      pick the draft that already holds version 1.1.
   4. Select the platform (**iOS**) and the app version (**1.1**) to
      include. The pack and the version must be in the **same draft
      submission**.
   5. Set `FOUNDER_PACK_ENABLED=on` on Render, or the reviewer finds no card.
      The owner turned it off on 21 Dec 2026 until this moment. Leave it on
      while Apple reviews.
   6. In the submission, check that both are listed, then click **Submit for
      Review**. The statuses go from Prepare for Submission to **Ready for
      Review** (added, not sent yet), then **Waiting for Review**.

   If Add for Review isn't offered, fill in the product's missing details
   first. If Apple accepts the pack but rejects the version, the pack stays
   **Accepted**, not Approved, until the whole submission passes.
   The reviewer's notes: app-store-listing.md, section 3b.
   Button and status names read on 22 Dec 2026 in Apple's help pages "Submit
   an In-App Purchase" and "In-App Purchase statuses"
   (developer.apple.com/help/app-store-connect); not tried in App Store
   Connect.

5. **App Store Server Notifications V2**: App Information › App Store
   Server Notifications, Version 2, both Production and Sandbox URLs:
   `https://<the game server's Render address>/api/founder/apple/notifications`.
6. **The app's Apple ID** (a number): App Information › Apple ID. It goes in
   Render as `APPLE_APP_APPLE_ID`.
7. **Apple's root certificate**: download **Apple Root CA - G3** from
   https://www.apple.com/certificateauthority/ (the .cer file), and put it in
   Render as `APPLE_ROOT_CAS`, base64 of the file
   (`base64 -i AppleRootCA-G3.cer`). It is public, not a secret; it is not in
   the repo because apple.com can't be reached from the sessions' machines.
8. **App Store Server API key** (optional for now): Users and Access ›
   Integrations › In-App Purchase › Generate. The server checks signed
   transactions without it; it is only needed later for looking up
   transactions or refund history. If made: `APPLE_IAP_KEY_ID`,
   `APPLE_IAP_ISSUER_ID`, `APPLE_IAP_PRIVATE_KEY` (the .p8 can be downloaded
   once). Not read by the code yet.
9. **Sandbox tester**: Users and Access › Sandbox, to buy without paying.
10. **Privacy label** (App Privacy): add **Purchases › Purchase History**,
    Linked to the user, purpose **App Functionality**, not used for
    tracking. Payment info is Apple's, not ours.

### Google (Play Console)

The repo has no Android app yet (`apps/client/android` doesn't exist): the
server and the purchase code support Google Play, but an Android build has to
be made (`npx cap add android`) before any of this is used.

1. **Payments profile** (merchant account) linked to the developer account.
2. **15% service fee**: Google charges 15% on the first $1M a year once you
   enrol in the fee tier (Play Console › Settings › Developer account ›
   ... ; the exact menu is chưa kiểm).
3. **Create the product**: Monetize › Products › In-app products (one-time
   products): Product ID `com.litojace.elementarena.founder`, price $9.99,
   activate it.
4. **Service account** for the server: Google Cloud › IAM › Service
   accounts › create one and a JSON key; in Play Console › Users and
   permissions, invite its email with **View financial data** and **Manage
   orders and subscriptions**. Put the JSON key in Render as
   `GOOGLE_PLAY_SERVICE_ACCOUNT` (the file's text, or base64 of it).
5. `GOOGLE_PLAY_PACKAGE_NAME`: the Android app's package name
   (`com.litojace.elementarena` if it keeps the iPhone's id).
6. **License testers**: Settings › License testing, to buy without paying
   (their purchases are recorded as Sandbox).
7. **Data safety**: Financial info › Purchase history, collected, for App
   functionality.

### Render (the game server's environment)

| Variable                      | Value                                            |
| ----------------------------- | ------------------------------------------------ |
| `FOUNDER_PACK_ENABLED`        | `on` to sell; anything else (or missing) is off  |
| `APPLE_APP_BUNDLE_ID`         | already set (Sign in with Apple)                 |
| `APPLE_APP_APPLE_ID`          | the app's numeric Apple ID                       |
| `APPLE_ROOT_CAS`              | base64 of Apple Root CA - G3 (.cer)              |
| `GOOGLE_PLAY_PACKAGE_NAME`    | the Android package name                         |
| `GOOGLE_PLAY_SERVICE_ACCOUNT` | the service account's JSON key (or base64 of it) |
| `SUPABASE_SERVICE_ROLE_KEY`   | already set                                      |

`FOUNDER_PACK_ENABLED` is the owner's to switch. Keep it on while Apple reviews
a version, or the reviewer finds no card. Off hides the pack at once; receipts
are still honoured (a player who paid always gets the pack).

## Checks before it went on sale

A tick has a record behind it. An open box means that no session has one, not
that the check failed: on 24 Dec 2026, about 2:10 AM PT, the owner tried 1.0
and 1.1 with the pack on and said that everything works, without going item by
item. They said the same of 1.1 from the App Store that day, about 12:45 PM PT,
again without naming items.

- [ ] **The founder objects exist in production.** The migration was
      applied by Render's deploy itself (`preDeployCommand` in
      `render.yaml`, `migrate-production.mjs`, at 15:51 UTC on 15 Dec,
      `how = 'auto'`), so the GitHub Actions run on the merge (`09df291`,
      run 49580838028) found nothing left to run ("Production is up to
      date"). A read-only check that day (by the owner's other account)
      found the tables and functions, and `arena_iap_purchases` empty.
      Before turning the pack on, check again with a read-only query
      (Supabase SQL editor or the service role), changing nothing:

      ```sql
      select file, how, applied_at from arena_ops.migration_files
       where file = '20261215120000_founder_pack.sql';
      select to_regclass('public.arena_iap_accounts') as accounts,
             to_regclass('public.arena_iap_purchases') as purchases,
             to_regclass('public.arena_iap_notifications') as notifications,
             to_regprocedure('public.arena_iap_founder_grant(jsonb)') as grant_fn,
             to_regprocedure('public.arena_iap_founder_revoke(jsonb)') as revoke_fn,
             (select count(*) from public.arena_shop_items
               where id in ('founder-frame', 'founder-aura') and not active) as items,
             (select count(*) from public.arena_titles where name = 'Founder') as title;
      ```

      Every column must be non-null; `items` must be 2 and `title` 1. If
      any is missing, don't turn the pack on: the fix goes through a new
      migration in a PR, never by hand on production.

- [x] The Founder design PR (#1342) has merged: the frame and aura art,
      and the title's colour.
- [ ] Every step in "What the owner must do" above is done.
- [ ] The sandbox checklist below passes end to end.

## Store text (draft, English, for the owner to approve)

Store and legal text stays in English and needs the owner's approval
before it is entered.

- **Display Name** (Apple: 2–30 characters): `Founder Pack`
- **Description** (Apple: up to 45 characters):
  `12,000 coins, a Founder frame, aura and title`
- **Google title**: `Founder Pack`
- **Google description**: `Back TussleTails early: 12,000 coins plus the
Founder frame, the Founder aura and the Founder title. One per account.`

**The first real purchase went through** on 24 Dec 2026, 12:52 PM PT, in 1.1
from the App Store. The server's log has `arena-iap`, step `grant`,
environment `Production`, twice: first from Apple's notification
(`duplicate: false`, the grant), then two seconds later the app's own receipt
(`duplicate: true`, the expected second copy, which grants nothing). So both
ways in work with real receipts, and `APPLE_APP_APPLE_ID` is right.

It also showed a fault: with the notification first, the buyer got everything
but no thank-you. The server mends it since 24 Dec, 4:46 PM PT (#1687; "The
store may tell the server first", above). A real purchase since then is not
checked: its log line from the app should say `firstTold: true`.

## Testing checklist (sandbox)

- [ ] Sandbox purchase on an iPhone build: coins +12,000, frame, aura and
      title owned, ledger `iap-founder`, the transaction finished.
- [ ] Send the same receipt again: `duplicate: true`, nothing added.
- [x] Buy again with the same Apple ID while signed in to another game
      account: no coins, a 409, the card says the pack belongs to another
      game account, and the `arena-iap` log line has `"otherAccount":true`
      (the server's log, 24 Dec 2026, 1:43 AM PT).
- [ ] **To buy the pack again in the sandbox**, a store account that
      already owns it gets the old purchase back, with no new purchase.
      Use a new sandbox tester, or clear the tester's purchase history in
      App Store Connect: Users and Access › Sandbox, select the tester,
      Clear Purchase History, then confirm in the dialog. That cannot be
      undone and doesn't touch real App Store purchases. The menu names are
      from Apple's help page "Manage Sandbox Apple Account settings"
      (developer.apple.com/help/app-store-connect), read on 18 Dec through
      a summary, not word for word. Clearing it on the iPhone itself
      (Settings › Developer › Sandbox Apple Account): chưa kiểm. TestFlight
      buys with the tester's own Apple ID, which is not a sandbox tester,
      and whether that history can be cleared: chưa kiểm.
- [ ] Kill the app right after Apple's sheet: at the next sign-in the pack
      arrives once.
- [ ] Restore Purchases on a second device signed in to the same account.
- [ ] Refund in the sandbox: the `REFUND` notification takes the pack back.
- [ ] TestFlight against the production server: the purchase arrives
      (this is App Review's path).
- [ ] A guest sees "Save your account first" and a Save account button in
      Buy's place; it opens the player card, and closing that leads back to
      the Shop's Today tab (from 2.0).
- [ ] Ask to Buy (pending): the card says it is waiting; it arrives once
      approved. How the plugin reports a pending iPhone purchase is chưa kiểm.

## Not checked (chưa kiểm)

- A refund of a real purchase.
- The plugin `@capgo/native-purchases` 8.11.2 on a real Android device.
- Google's purchases.products.get / acknowledge / voidedpurchases calls
  against the real API (tested only against a stand-in).
- Google Play's fee-tier menu names.
