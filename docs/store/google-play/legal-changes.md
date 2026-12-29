# Legal wording before the closed test: proposal

**A proposal for the owner. Nothing is published or built.** Checked on 29 Dec
2026 in the code on `main` and on `claude/game-2-0`. No lawyer has read it.

**Internal testing can start without any of this.** Settle it before the closed
test.

**The full pages to read,** every change marked: [Terms](legal/terms.pdf),
[privacy policy](legal/privacy.pdf). Their sources are the `.html` files beside
them.

## What Google asks

- Players must **accept** the app's terms or user policy **before** they create
  or upload content, and the step can't be skipped. A link alone isn't enough
  ([user-generated content](https://support.google.com/googleplay/android-developer/answer/9876937),
  [Google's guidance](https://support.google.com/googleplay/android-developer/answer/12923286)).
- The terms are separate from the privacy policy and forbid objectionable
  content. The game also needs report and block, which it has.

Read in search results only: that site is blocked from here. Not found: whether
reviewers check this for a closed test. Production is where it surely counts.

## 1. Terms of use: use 2.0's, on main, earlier

The owner approved the Terms (second draft) for 2.0, with a panel that asks for
**Agree** before the Lobby. The text already has the rules Google wants: no
harassment, no hateful or sexual words or pictures, no pictures you have no
right to, and report, mute and block. The panel can't be skipped, except when
our server doesn't answer within 5 seconds: the game then opens and asks at the
next start.

**The smallest thing that does the job:**

1. Bring the panel from `claude/game-2-0` to `main` as it is: the panel, its
   words in six languages, the server route, the table and the tests. Same
   files, so 2.0 merges cleanly.
2. Publish the Terms with the changes below, and set their date.
3. Build the Android app **after** that. An older build never asks.
4. On 2.0's day, publish the approved 2.0 text with a new date. Everyone is asked
   once more, which is right, because coin packs are a real change.

**What players notice:** browser players are asked at their next start too, not
only Android testers. The iPhone app asks from its next version.

A smaller route, a line such as "By playing you accept the Terms", is quicker
but weaker: Google's words are "accept" and "cannot be skipped", and players who
already have an account would never see it.

### What the approved text says that isn't true on main yet

| Where                     | Approved for 2.0                                                                                          | Proposed until 2.0                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| In short                  | "What you can buy, you buy in the app, through the App Store."                                            | "What you can buy, you buy in the iPhone and iPad app, through the App Store."                                              |
| What you can buy          | "**Coin packs**, as often as you like."                                                                   | Taken out. The Founder pack line stays                                                                                      |
| What you can buy          | "Purchases are made in the app only: the website and the browser game sell nothing."                      | "Purchases are made in the iPhone and iPad app only: the website, the browser game and the Android app sell nothing."       |
| Bonus coins               | The whole paragraph                                                                                       | Taken out                                                                                                                   |
| Refunds, coin packs       | "**Coin packs:** the coins of that pack leave your balance, bonus included."                              | Taken out                                                                                                                   |
| **Refunds, earned coins** | "Coins you earned by playing stay yours. … we don't take earned coins to make up the rest, now or later." | "If you've already spent some of the pack's coins, coins you earned are taken instead. Your balance never goes below zero." |
| Where it goes             | "…restored from the Shop on any device where you sign in to that account in the app."                     | "…restored from the Shop on any iPhone or iPad where you sign in to that account in the app."                               |
| The iPhone app and Apple  | "In the app, Apple's standard license for apps applies…"                                                  | "In the iPhone and iPad app, Apple's standard license for apps applies…"                                                    |

**The refund row matters most.** On `main`, a refund of the Founder pack takes up
to 6,000 coins from the whole balance, earned ones included. The kinder rule
comes with 2.0's `20261227140000_refund_bought_coins.sql`. Published as it is
today, the text would promise something the game doesn't do.

**For 2.0's text too:** the rows on what you buy in the app, where purchases are
made, where it goes, and Apple's license. With an Android app out,
"the app" no longer means only the iPhone.

**The owner fills in the legal name** at publishing. It never goes in the
repository.

## 2. Privacy policy: the changed sentences

The two copies are `apps/client/public/privacy.html` and the website's, made
from it. The effective date changes with them (now December 16, 2026).

**A. First lines**

> Old: "…and the TussleTails app for iPhone) collects…"
>
> New: "…and the TussleTails app for iPhone, iPad and Android) collects…"

**B. Performance reports**

> Old: "In the iPhone app, it also sends your phone's model and iOS version."
>
> New: "In the app, it also sends your device's model and its iOS or Android version."

The Android app sends exactly these two extra values, for example "SM-S948U"
and "16", after a match. They come without the account, as the page already
says.

**C. Under "Your account", only if the Agree panel goes up** (approved for 2.0)

> New: "**Agreeing to our terms:** which version you agreed to, and when."

**D. Purchases.** Today's page says the pack can be bought "in the iPhone or
Android app". The Android app sells nothing, and our Data safety answers say so,
so the two would disagree. Proposed, close to the words approved for 2.0:

> Old: "Only if you buy the Founder pack in the iPhone or Android app. Apple or Google takes the payment: we never see…"
>
> New: "Only if you buy the Founder pack in the iPhone or iPad app. Apple takes the payment: we never see…"

> Old: "Apple's includes the price, the currency and the country or region of your App Store account; Google's is a purchase token."
>
> New: "It includes the price, the currency and the country or region of your App Store account."

> Old: "**Apple and Google**, only if you buy the Founder pack: the App Store or Google Play takes the payment…"
>
> New: "**Apple**, only if you buy the Founder pack: the App Store takes the payment…"

> Old: "…or cancel anything with Apple or Google."
>
> New: "…or cancel anything with Apple."

**For 2.0:** its approved privacy draft still has the old A and B, so both need
the new words there too. Its test also stops when the live page gets a newer
date than the draft started from; that is on purpose, so update the draft then.

## What the owner decides

1. Terms with the Agree panel on `main` before the closed test: yes or no?
2. The eight changes to the Terms, for the time until 2.0.
3. Privacy changes A, B and D, and C if the answer to 1 is yes.
4. The date, and the legal name, at publishing.
