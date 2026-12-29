# Selling on Android: a plan

**A plan only. It is real money, so nothing is built before the owner says
yes.** Written 29 Dec 2026. Today the Android app sells nothing, on purpose.

**Recommendation:** run the 14-day test without selling. Add the Founder pack
in an update once the app is close to production, and coin packs later, after
the Founder pack has sold cleanly.

## What we have

| Part                                                     | State                                                                              |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Server check of a Google purchase (`google-receipts.ts`) | Written: verifies, grants, acknowledges. Tested with a stand-in, never with Google |
| Refunds (`google-voided.ts`)                             | Written: reads Google's list every hour                                            |
| `POST /api/founder/google`, one pack per account         | Written and tested with a stand-in                                                 |
| App plugin (`@capgo/native-purchases` 8.11.2)            | Installed for iPhone; **left out** of the Android app. Uses Play Billing 9.1.0     |
| Coin packs                                               | Nothing, on either store. Research only: [iap-research.md](../../iap-research.md)  |

Google requires Play Billing 8 or newer for new apps and updates since 31 Aug
2026, and accepts version 9 until 31 Aug 2028
([Android](https://developer.android.com/google/play/billing/deprecation-faq)), so
9.1.0 is fine.

## Step 1: the Founder pack

**The owner, in Google's consoles:**

1. Create the **payments (merchant) profile** and link it to the developer
   account. Its business country can't be changed later. A personal account
   that makes money shows its **full address** on Google Play.
2. Create a **one-time product**: Monetize with Play → Products → One-time
   products. ID `com.litojace.elementarena.founder` (it can never be changed or
   reused), $9.99, then Activate.
3. Choose the countries. On the iPhone the pack isn't sold in the 27 EU
   countries. **Decide whether Android follows.**
4. Make a **service account** key in Google Cloud and give it access in Play
   Console. Put it in Render yourself as `GOOGLE_PLAY_SERVICE_ACCOUNT`, with
   `GOOGLE_PLAY_PACKAGE_NAME` = `com.litojace.elementarena`. No session needs
   to see it. Details: [founder-pack.md](../../founder-pack.md).
5. Add yourself as a **license tester**, to buy without paying.
6. In App content, change two answers: Data safety gains **Financial info →
   Purchase history**; the content rating gains **digital purchases: Yes**.

**A session, in the code (one PR, full lane):**

1. Put the plugin in the Android build and open the `storeSellsHere` gate.
   Change the test that asserts there is no `BILLING` permission.
2. **Fix slow payments (a gap I found).** When a payment is still pending, the
   Android plugin reports an _error_ with the code `PURCHASE_PENDING`;
   `store-plugin.ts` expects a normal answer, so the player would see a failure
   message. With a test.
3. Give Android its own on/off switch on the server. `FOUNDER_PACK_ENABLED` is
   shared with the iPhone, so turning Android off today would stop both.
4. Check that no purchase text says "App Store" on Android, and look at the
   card on Android phone sizes.

**Together, on an internal test build:** buy, cancel, a slow payment that
clears, a slow payment that fails, restore on a second phone, a second game
account, and a refund that takes the pack back. An unacknowledged purchase is
refunded by Google after three days, so check that ours are acknowledged.

## Step 2: coin packs

These need more than Step 1, because they can be bought again and again:

- a shared list of packs (ID, coins), read by both the app and the server;
- a grant **per purchase**, not per account, and a migration for it;
- the server **consuming** each purchase after granting it, or the player can
  never buy that pack twice. Our server only acknowledges today;
- refunds that take back that pack's coins;
- the same for the iPhone, or a decision to start with one store;
- **the owner:** the packs, their prices, and how they sit beside what players
  earn. "All for coins you can earn by playing" stays true, but it reads
  differently once coins are sold.

## What Google takes

Google's 2026 announcements describe, for the US, the UK and the EEA since 30
Jun 2026, a 10% service fee on the first $1M a year plus 5% for using Play
Billing: **about 15%, or $1.50 of $9.99**. Google's pages differ for other
countries, and I read them only in search results. Check the rate Play Console
shows before you set a price. (`founder-pack.md` describes the older rule.)

## Questions for the owner

1. Sell the Founder pack on Android at all, and when?
2. The EU: follow the iPhone (not sold there), or not?
3. Is your address on a public page acceptable, or should the app move to a
   company account first?
4. Coin packs: ever, and on both stores at once?
