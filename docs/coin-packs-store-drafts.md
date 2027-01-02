# Version 2.0: price notice and store drafts

**DRAFTS. Nothing here is sent, published, pasted or switched on.** The owner
decides on every line through the coordinating session. How the packs work:
[coin-packs.md](coin-packs.md).

## What the owner decided (25 Dec 2026)

1. **The new prices and the packs start on the day 2.0 comes out,** without the
   two weeks' notice decided at first (the owner, 26 Dec 2026, through the
   coordinating session; around 2 January 2027, a wish and not a fixed day).
   Still the owner's: the day itself, whether a mail goes out, and when
   (section 1). In App Store Connect, choose to release 2.0 by hand, so the day
   is ours and not the review's.
2. **A short Terms page is up before any pack is sold.** The owner has no
   lawyer; the second draft is written (section 6). Players press Agree once.
3. **On the first day the packs are sold in every country the game is in,
   except Japan, South Korea, the European Union, Norway, Iceland and
   Liechtenstein,** until the law there is checked (section 7: the list and
   the clicks). The game stays in those countries, and its Shop simply has no
   Coins tab.
   The coordinating session added the United Kingdom to the list the same day:
   the law there couldn't be settled from what we could read (section 7).
4. **The Founder pack is off sale in the 27 countries of the European Union**
   since 25 December 2026 (the owner, in App Store Connect: 148 of 175
   countries or regions stay selected). It sells as before everywhere else,
   and who bought it keeps it. The app itself stays in the EU's stores. Apple
   gives no price there, so the game hides the Founder card by itself.

### The order this gives

Step by step, with what to check and how to go back, in the owner's language:
[coin-packs-launch-day.md](coin-packs-launch-day.md). What shapes it:

- **The new prices have a start of their own** (`SHOP_PRICES_FROM`,
  [coin-packs.md](coin-packs.md), "The day the new prices start"). Until then
  2.0 shows and charges today's prices, so nothing gets dearer when 2.0 is
  merged or while Apple reviews it.
- **2.0's server is live before the app is submitted,** or the reviewer finds no
  Coins tab. So the website has 2.0 some days before the App Store.
- **Both legal pages go up with 2.0's merge,** never before (they speak of 2.0),
  and the app sent to Apple is built after it: it carries `TERMS_VERSION`.
- **The packs go on before the app is submitted; the price start is set after
  Apple has approved.** A late review then needs nothing undone.
- **If a mail named a day,** the prices may start later than that day, never
  earlier.
- A morning hour in California is the same date from Hawaii to Europe. In Asia
  it is already evening or the next day, so nobody pays more before the day.

## 1. The notice before the prices go up

### Where it shows

- **System mail to everyone** ([system-mail.md](system-mail.md)). The website and
  every app from 1.0 on have the System tab and read the mail in the player's
  language, so no release is needed. No gift. `audience: "all"`. Two ways, the
  owner's choice:
  - **Some days before:** the words with `{DATE}`. `includeNew: true` (a new
    player saves up too), `hours` up to the day itself. They hold for any number
    of days, and must not go out on the day: "until {DATE}" is then over.
  - **On the day:** the second set of words, once the new prices have started.
    `includeNew: false`, `hours: 336` (14 days).
- **App 1.x can show the mail and nothing more.** A note in the Shop itself
  would need a new version of the app.
- **Optional, website only:** one calm line on the Shop's Today tab, as a
  small pull request to `main` of its own. Recommended only if the mail is
  read by few players (`GET /api/admin/mail` counts the reads).

### What it must not say

- Not "last chance" and no countdown: the owner asked for no pressure.
- Not "everything costs more from {DATE}": an app still on 1.x keeps the old
  prices until it is updated, and what stays the same is said.
- Not "the price you see today": today's deal is another one tomorrow. Hence
  "prices stay just as they are".

### The words, sent before the day

Every item, rarity and currency word below is the one the Shop shows in that
language (`fighters.slot.*`, `fighters.rarity.*`, `misc.price.shards`,
compared on 25 Dec 2026).

`{DATE}` is written out by hand in each language when the date is set.
Titles are 3 to 60 characters and bodies at most 1,000 (`mail.ts`).

**English (en)**, title 27 characters, body 355

```notice
Shop prices change with 2.0

Heads up, savers! When version 2.0 lands on {DATE}, most skins, auras, entrances, victories and frames will cost more coins. An Epic skin, for example, goes from 3,500 to 4,000.

What stays the same: Common skins, pets, Void Shards and the coins you earn. Everything you own stays yours.

Been eyeing something? Until {DATE}, prices stay just as they are.
```

**Vietnamese (vi)**, title 29 characters, body 383

```notice
Giá trong Shop đổi từ bản 2.0

Chào bạn! Khi bản 2.0 ra mắt vào {DATE}, phần lớn skin, hào quang, hiệu ứng ra sân, hiệu ứng kết màn và khung sẽ cần nhiều xu hơn. Ví dụ, một skin Sử thi sẽ từ 3.500 lên 4.000 xu.

Những thứ vẫn giữ nguyên: skin Thường, thú cưng, Mảnh Hư Không và số xu bạn kiếm được. Món nào bạn đang có thì vẫn là của bạn.

Bạn đang để mắt tới món nào? Trước {DATE}, giá vẫn giữ nguyên như bây giờ.
```

**Spanish (es)**, title 43 characters, body 417

```notice
Los precios de la Tienda cambian con la 2.0

¡Aviso para quienes ahorran! Cuando llegue la versión 2.0 el {DATE}, la mayoría de skins, auras, entradas, victorias y marcos costarán más monedas. Por ejemplo, una skin Épica pasará de 3500 a 4000.

Lo que sigue igual: las skins Comunes, las mascotas, los Fragmentos del Vacío y las monedas que ganas. Todo lo que tienes sigue siendo tuyo.

¿Le tienes echado el ojo a algo? Hasta el {DATE}, los precios siguen igual.
```

**Simplified Chinese (zh-Hans)**, title 15 characters, body 159

```notice
2.0 版本起，商店价格有调整

攒金币的朋友们注意啦！2.0 版本将于 {DATE} 上线，届时大部分皮肤、光环、登场、胜利和头像框需要更多金币。例如，史诗皮肤将从 3,500 金币调整为 4,000 金币。

不变的有：普通皮肤、宠物、虚空碎片，以及你赚到的金币。你已拥有的一切仍然是你的。

有心仪的东西吗？{DATE} 之前，价格都和现在一样。
```

**Japanese (ja)**, title 17 characters, body 205

```notice
2.0でショップの価格が変わります

コインをためているみんなへ！{DATE}のバージョン2.0から、ほとんどのスキン、オーラ、登場、勝利、フレームの価格が上がります。たとえばエピックスキンは3,500コインから4,000コインになります。

変わらないもの：コモンスキン、ペット、虚空のカケラ、そしてもらえるコインの量。持っているものは、これからもずっとあなたのものです。

気になるアイテムがある？{DATE}になるまでは、今の価格のままです。
```

**Korean (ko)**, title 17 characters, body 213

```notice
2.0부터 상점 가격이 바뀌어요

코인 모으는 분들, 주목! {DATE}에 2.0 버전이 나오면 대부분의 스킨, 오라, 등장, 피날레, 프레임에 코인이 더 필요해요. 예를 들어 영웅 스킨은 3,500코인에서 4,000코인이 돼요.

그대로인 것: 일반 스킨, 펫, 공허의 조각, 그리고 여러분이 버는 코인이에요. 이미 가진 건 계속 여러분 거예요.

눈여겨본 게 있나요? {DATE} 전까지는 지금 가격 그대로예요.
```

### The words, sent on the day

Not approved yet. They say "in version 2.0", because an app still on 1.x keeps
its prices.

**English (en)**, title 22 characters, body 258

```notice
New Shop prices in 2.0

Version 2.0 is here! In it, most skins, auras, entrances, victories and frames cost more coins. An Epic skin, for example, goes from 3,500 to 4,000.

What stays the same: Common skins, pets, Void Shards and the coins you earn. Everything you own stays yours.
```

**Vietnamese (vi)**, title 26 characters, body 292

```notice
Giá mới trong Shop bản 2.0

Bản 2.0 ra mắt rồi! Từ bản này, phần lớn skin, hào quang, hiệu ứng ra sân, hiệu ứng kết màn và khung cần nhiều xu hơn. Ví dụ, một skin Sử thi từ 3.500 lên 4.000 xu.

Những thứ vẫn giữ nguyên: skin Thường, thú cưng, Mảnh Hư Không và số xu bạn kiếm được. Món nào bạn đang có thì vẫn là của bạn.
```

**Spanish (es)**, title 38 characters, body 307

```notice
Nuevos precios en la Tienda con la 2.0

¡Ya está aquí la versión 2.0! En ella, la mayoría de skins, auras, entradas, victorias y marcos cuestan más monedas. Por ejemplo, una skin Épica pasa de 3500 a 4000.

Lo que sigue igual: las skins Comunes, las mascotas, los Fragmentos del Vacío y las monedas que ganas. Todo lo que tienes sigue siendo tuyo.
```

**Simplified Chinese (zh-Hans)**, title 11 characters, body 114

```notice
2.0 版本商店新价格

2.0 版本上线啦！从这个版本起，大部分皮肤、光环、登场、胜利和头像框需要更多金币。例如，史诗皮肤从 3,500 金币调整为 4,000 金币。

不变的有：普通皮肤、宠物、虚空碎片，以及你赚到的金币。你已拥有的一切仍然是你的。
```

**Japanese (ja)**, title 11 characters, body 158

```notice
2.0のショップ新価格

バージョン2.0が登場！このバージョンから、ほとんどのスキン、オーラ、登場、勝利、フレームの価格が上がります。たとえばエピックスキンは3,500コインから4,000コインになります。

変わらないもの：コモンスキン、ペット、虚空のカケラ、そしてもらえるコインの量。持っているものは、これからもずっとあなたのものです。
```

**Korean (ko)**, title 14 characters, body 161

```notice
2.0 상점 새 가격 안내

2.0 버전이 나왔어요! 이 버전부터 대부분의 스킨, 오라, 등장, 피날레, 프레임에 코인이 더 필요해요. 예를 들어 영웅 스킨은 3,500코인에서 4,000코인이 돼요.

그대로인 것: 일반 스킨, 펫, 공허의 조각, 그리고 여러분이 버는 코인이에요. 이미 가진 건 계속 여러분 거예요.
```

## 2. The five products

Apple allows a display name of 2 to 30 characters, a description of up to 45
and review notes of up to 4,000
([In-App Purchase information](https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/in-app-purchase-information),
read at the source on 26 Dec 2026). Google Play allows 55 and 200, and
recommends names of 25 or fewer
([Create an in-app product](https://support.google.com/googleplay/android-developer/answer/1153481?hl=en),
read through a search on 25 Dec 2026).

Type: **Consumable**. The names say what you get and nothing about the
picture, so they hold whichever art is picked.

| Product ID                          | Price (US) | Display name (length) | Description (length)                            |
| ----------------------------------- | ---------: | --------------------- | ----------------------------------------------- |
| `com.litojace.elementarena.coins.1` |      $1.99 | 2,200 Coins (11)      | 2,200 coins to spend in the in-game Shop. (41)  |
| `com.litojace.elementarena.coins.2` |      $4.99 | 5,800 Coins (11)      | 5,800 coins to spend in the in-game Shop. (41)  |
| `com.litojace.elementarena.coins.3` |      $9.99 | 12,000 Coins (12)     | 12,000 coins to spend in the in-game Shop. (42) |
| `com.litojace.elementarena.coins.4` |     $19.99 | 28,000 Coins (12)     | 28,000 coins to spend in the in-game Shop. (42) |
| `com.litojace.elementarena.coins.5` |     $49.99 | 80,000 Coins (12)     | 80,000 coins to spend in the in-game Shop. (42) |

### Languages

**English (U.S.) alone is enough, and is what the owner's steps say.** Apple asks
for one language, and store texts stay in English (CLAUDE.md, "Six languages").
The tiles in the game speak the player's language either way; only Apple's own
payment sheet shows the names below.

If the owner wants more, two languages are of use: the packs aren't sold in
Spain, Japan, South Korea or mainland China.

|  Coins | Vietnamese: name, description                              | Spanish (Mexico): name, description                                |
| -----: | ---------------------------------------------------------- | ------------------------------------------------------------------ |
|  2,200 | 2.200 xu (8), 2.200 xu để dùng trong Shop của game. (37)   | 2,200 monedas (13), 2,200 monedas para la Tienda del juego. (39)   |
|  5,800 | 5.800 xu (8), 5.800 xu để dùng trong Shop của game. (37)   | 5,800 monedas (13), 5,800 monedas para la Tienda del juego. (39)   |
| 12,000 | 12.000 xu (9), 12.000 xu để dùng trong Shop của game. (38) | 12,000 monedas (14), 12,000 monedas para la Tienda del juego. (40) |
| 28,000 | 28.000 xu (9), 28.000 xu để dùng trong Shop của game. (38) | 28,000 monedas (14), 28,000 monedas para la Tienda del juego. (40) |
| 80,000 | 80.000 xu (9), 80.000 xu để dùng trong Shop của game. (38) | 80,000 monedas (14), 80,000 monedas para la Tienda del juego. (40) |

### What the owner does

In App Store Connect, click by click, with every text to paste, the review
picture and the countries:
[coin-packs-owner-steps.md](coin-packs-owner-steps.md). On Render, and when:
[coin-packs-launch-day.md](coin-packs-launch-day.md).

- The server notification address stays the one the Founder pack uses.
- Turning the packs on before Apple has approved is safe: apps 1.x have no code
  for them and the website sells nothing, so only the reviewer and testers see
  them.

Google Play comes later: the Android app sells nothing yet.

## 3. App Store listing

### Description, the line to replace (section 3 of app-store-listing.md)

Today: `- Hundreds of skins in five rarities, all for coins you earn by playing`

It is out of date twice: coins can be bought since 1.1, and Mythical skins
take Void Shards, not coins. Proposed:

```description
- Hundreds of skins in five rarities. Earn coins by playing, or pick up a coin pack
- Mythical skins are never for sale: they unlock with Void Shards you earn in the game
```

"No ads. No trackers. No loot boxes." stays true.

### Notes for the reviewer, 2.0

Replaces the "In-app purchase" paragraph in section 6:

```notes
In-app purchases:
1. Founder Pack (Non-Consumable, com.litojace.elementarena.founder), once per account. It now gives 12,000 in-game coins; before 2.0 it gave 6,000, and earlier buyers have received the other 6,000. The frame, aura and title are the same.
2. Five coin packs (Consumable, com.litojace.elementarena.coins.1 to .5): 2,200, 5,800, 12,000, 28,000 and 80,000 in-game coins. They can be bought more than once.

To find them: log in with the demo account, then in the Lobby tap Shop, then the last tab, Coins (until it is opened, on a small phone in some languages the tab shows only its coin icon). When an item costs more coins than the player has, a "Buy coins" button leads to the same place.

- Each tile shows a base amount and, from the second pack on, a bonus on top ("11,000" and "+1,000"); the product's name is their sum (12,000 Coins), and that sum is what arrives. The bonus is a permanent part of the pack, not a limited offer. Nothing is random.
- In the sandbox an account is credited for up to 10 packs a day.
- Coins buy skins and other looks, pets and Lobby dens. They never expire and can't be traded, sent to another player or cashed out.
- A pet can help in fights against bots and bosses, never against people.
- Coins arrive as soon as our server has checked the purchase with the App Store. If the connection drops, the purchase is kept and delivered the next time the player signs in.
- Coin packs are consumable, so there is nothing to restore: the balance is kept with the player's account and is there on every device. "Restore purchases" is for the Founder Pack.
- Guests can't buy: they are asked to save their account first, so a purchase is never lost.
- At launch the coin packs are not on sale in every country; the Shop shows only what the App Store sells to the player.
```

To check before it goes out: the path, on the final build.

What the notes state, held against the code on 25 Dec 2026:

| Statement                                 | Where the code says so                                                                                                                                                                                |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A pet never helps against people          | `petAwake` in `apps/server/src/simulation.ts`: no power while any enemy is a person                                                                                                                   |
| Void Shards can't be bought               | `arena_grant_shards` is the only way to get them: matches, raids, the Spire, mastery, bounties, the Weekend Cup, Golden Hour, the story and gifts in our own mail. No coin or store purchase calls it |
| Coins never expire                        | No migration takes coins away for time; a balance goes down only for something bought, a refund, or an admin's correction                                                                             |
| Coins can't be sent, traded or cashed out | No function moves coins from one player to another, and none pays money out                                                                                                                           |
| Dens are bought with coins                | `arena_buy_den` (`20261205120000_lobby_dens.sql`)                                                                                                                                                     |

## 4. App Privacy

The answers don't change: **Purchases → Purchase History**, linked to the
user, for App Functionality, not for tracking. Only our own note in section 5
of app-store-listing.md grows to:

> The Founder Pack and coin pack purchases: store, transaction ID, product,
> quantity, date, coins, refund (`arena_iap_purchases`,
> `arena_iap_coin_purchases`)

### Privacy policy (legal text, English only)

Held against `apps/client/public/privacy.html` (16 December 2026) on 25 Dec.

**Already said, and true:** Apple takes the payment and we never see a card or
billing details; Apple sends us a signed record of the purchase; we keep any
refund the store tells us of; records of purchases stay after an account is
deleted, for refunds, accounting and tax, without the account ID.

**Missing or out of date with 2.0,** with the words proposed:

1. Coin packs aren't named.
   - "Only if you buy the Founder pack in the iPhone or Android app." → "Only if
     you buy the Founder pack or coins in the iPhone app."
   - "in-game coins and items (earned in the game, or bought with the Founder
     pack)" → "in-game coins and items (earned in the game, or bought)"
   - "**Apple and Google**, only if you buy the Founder pack: …" → "**Apple**,
     only if you buy the Founder pack or coins: the App Store takes the payment
     under its own privacy policy, and tells us when a purchase is refunded."
2. Google as a seller comes out until the game sells there: also "Apple or
   Google takes the payment", "Google's is a purchase token" and "cancel
   anything with Apple or Google". (The push services keep naming Google.)
3. What stays in a purchase record after deletion could be plainer. Under "How
   long we keep it": "The store's own record still carries the random purchase
   ID. Once your account is deleted, that ID leads to nobody."
4. Agreeing to the terms (new in 2.0), under "Your account": "**Agreeing to our
   terms**: which version you agreed to, and when."
5. "Guest accounts live only on the device you play on" isn't exact: the account
   is on our server, only the login to it is on the device. Now the words of the
   Terms: "Guest accounts can be opened only from your device. If you log out,
   delete the app or clear your browser's data before saving yours with an email,
   it can't be recovered."

**The whole page with these words in it:**
[`apps/client/legal-drafts/privacy-2-0.html`](../apps/client/legal-drafts/privacy-2-0.html),
today's live page with the five changes the owner approved on January 1, 2027
([legal-2-0-changes.md](legal-2-0-changes.md), P1 to P5; point 4 above is live
already). Nothing serves it (`tests/unit/legal-drafts.test.ts`), and that test
fails if the live page's words change after the draft started from them.

Nothing changes for a suspended player who deletes the account: we keep no
trace of the login, as for everyone else.

## 5. Support page

"Can I buy coins with money?" says "Only in one way". Proposed:

> Yes, in the iPhone and iPad app. There are five **coin packs**, which you can
> buy as often as you like, and the **Founder pack**, a one-time supporter pack
> with 12,000 coins plus the Founder frame, aura and title, which nothing else
> gives. Prices are shown in your store's currency. They aren't sold in every
> country yet: the Shop shows what you can buy. You can also earn coins by
> playing, and against other players nothing you can buy gives an edge. The
> website and the browser game sell nothing.

A new question, "I bought coins and they aren't here":

> Close the game, open it again and sign in to the account you bought them
> with: a purchase that couldn't be delivered is sent again. Still missing?
> Email privacy@tussletails.com with your player name and the receipt from
> Apple. Refunds go through Apple.

And "What happens to my coins after a refund?":

> The coins from that pack leave your balance. Coins you earned by playing
> stay yours. When you spend, earned coins go first, so a refund takes only
> the bought coins you still have. If you've spent some, we don't take earned
> coins to make up the rest. You can go on playing and buying as usual.

### Deleting the account (in the game)

The dialog already says that coins go with the account. For a player who ever
bought a coin pack, one more line, shown the way the Founder pack's is:

> Coins you bought are deleted with your account and can't be restored or moved
> to another one. Deleting your account doesn't refund a purchase: refunds go
> through Apple.

Built for 2.0, in six languages ([coin-packs.md](coin-packs.md), "Deleting an
account"). The owner approved the words on January 1, 2027.

The whole page with these three answers waits in
[`apps/client/legal-drafts/support-coin-packs.html`](../apps/client/legal-drafts/support-coin-packs.html).
They go up before `COIN_PACKS_ENABLED` is switched on, and not before 2.0's
server ([coin-packs-launch-day.md](coin-packs-launch-day.md), step 2). Every
legal change of 2.0 on one page: [legal-2-0-changes.md](legal-2-0-changes.md).

## 6. The Terms page (legal text, English only)

**The draft:** [`apps/client/legal-drafts/terms.html`](../apps/client/legal-drafts/terms.html),
today's live page with the changes the owner approved on January 1, 2027
([legal-2-0-changes.md](legal-2-0-changes.md), T1 to T3). No lawyer has read it.

It is not in the game's build or on the website, and nothing links to it:
`tests/unit/legal-drafts.test.ts` checks the folders we serve, and
`scripts/verify-pwa.mjs` the finished build.

### Where its facts come from

| The page says                                             | Checked in                                                                                    |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| An independent developer in the United States; the email  | `privacy.html`, `support.html`                                                                |
| At least 13, asked by month and year of birth             | `age-gate.ts` (`MIN_AGE`)                                                                     |
| A guest account can't be recovered                        | `privacy.html`; `docs/accounts-setup.md`                                                      |
| Some names are turned down; a picture can be removed      | `name-filter.ts`; `arena_admin_avatar_photo`. There is no way to rename a player              |
| Coins have no expiry and can't be sent or cashed out      | Section 3's table                                                                             |
| Guests can't buy; one Founder pack per account            | `docs/coin-packs.md`, `docs/founder-pack.md`                                                  |
| Bonus coins arrive with the rest, and leave with a refund | `coin-packs.ts`; `20261227130000_coin_packs.sql`                                              |
| A refund takes bought coins only; earned are spent first  | `20261227140000_refund_bought_coins.sql`, for the coin packs and the Founder pack             |
| Chat stops, suspension, deletion                          | `arena_admin_chat_ban`, `arena_admin_set_suspended` (coins stay), `arena_admin_delete_player` |
| A suspended player can delete the account                 | `server.ts` (`authorize`), in the pull request for suspended players: on main first           |
| Void Shards are never sold                                | Section 3's table                                                                             |

### New rules, which no page of ours says today

The owner approves these as rules, not only as words:

- Players press **Agree** once, new and existing ones, and again when the terms
  change in a way that matters.
- Under 18: play and buy only with a parent's or guardian's permission. The
  game says it and doesn't check it.
- An account isn't sold, traded or given away.
- The "Playing fair" list: cheating, attacks, harassment, pretending to be
  someone else, contact details, ads and links.
- A player's name, picture and messages stay theirs, and we may store and show
  them to run the game.
- Copyright complaints by email: the picture goes promptly, its player is told,
  and an account that does it again and again is closed.
- An account we delete for breaking the rules is owed nothing, except where the
  law says so. 30 days to appeal by email. An appeal needs the account to still
  be there, so the practice is: suspend first, delete after 30 days
  ([accounts-setup.md](accounts-setup.md)).
- Closing the game: at least 60 days' notice, and sales stop the day it is
  announced.
- "As is", a limit on what we owe, 30 days of trying by email, then California
  law and courts or small claims. No arbitration, and nothing on class actions.
- In the app, Apple's standard license applies too and goes first.

### Decided by the owner (25 Dec 2026)

- The Agree panel, its words and look, and the license line under the packs and
  the Founder pack, as in the pictures.
- **The most we owe a player:** what the player paid in the last 12 months, or
  50 US dollars, whichever is more.
- **60 days' notice** before the game closes; coins and packs go off sale the
  day it is announced.

- **The words of both pages** ("Duyệt và giữ ở Anh"): the Terms, second draft,
  and every changed line of the privacy page, the one on guest accounts
  included. Any change of meaning from now on goes back to the owner first;
  `tests/unit/legal-drafts.test.ts` holds the approved words and fails on any
  change.
- **The Founder pack stays on sale in the United Kingdom.** The coin packs start
  without it (section 7).

**Publishing is not approved yet.** It happens on the day 2.0 comes out: the
owner is asked again then, and the legal name is filled in at that moment.

### Left open on purpose

- **The legal name.** The pages hold `{{LEGAL_NAME}}`, and Render fills it in
  ([terms-of-use.md](terms-of-use.md)). No name, address or phone number of the
  owner goes into this repository.
- **Copyright.** The paragraph is a fair rule. The protection of section 512 of
  the US copyright law also needs an agent registered with the
  [Copyright Office](https://www.copyright.gov/dmca-directory/), for a fee (6
  dollars on its pages) and with a postal address and phone number in a public
  directory. The owner's call; not needed for the page.

Not read at the source, because neither site opens from our sessions: Apple's
standard license (its 50 dollar limit) and section 17500.6 of California's
Business and Professions Code (AB 2426).

### To publish it, with 2.0

[terms-of-use.md](terms-of-use.md), "To publish 2.0's words".

### Questions for a lawyer

They stood at the end of the draft; no answer is needed to publish.

- Players can be 13. The Terms ask for a parent's permission under 18; the game
  doesn't check it. In California a minor can usually undo a contract, so a
  parent may ask for money back. Is anything more needed before a 13 to 17 year
  old buys coins?
- Do US states' rules on gift cards, stored value or unclaimed property apply to
  coins that are bought?
- The player sees one balance. Bought coins (bonus included) and earned coins are
  told apart in our records, with earned coins spent first. Is that enough for
  refunds and for the laws we sell under?
- A refund takes back bought coins only. If our records ever didn't add up for a
  player, the balance alone would decide, and we would be told to look at it. Is
  that fair and allowed as written?
- In the United Kingdom, is Apple's own wording at the purchase enough for the 14
  day right to cancel, or is anything asked of us? Does any rule like the
  European ones reach Switzerland, on sale from the first day?
- The Founder pack went off sale in the European Union on December 25, 2026, and
  players there who bought it keep it. Is the developer a "trader" under the
  Digital Services Act for those sales? The status is being verified by Apple:
  see App Store Connect.
- Is registering a copyright agent (section 512) worth it for player pictures?
- May the pages be in English only, when the game has six languages and is played
  in many countries?

### How the game asks

- Between sign-in and the Lobby: the panel with both pages, **Agree** and **Log
  out**. New and existing players, guests too. Once for each `TERMS_VERSION`; a
  small correction to the page keeps the old date and asks nobody.
- Kept in `arena_terms_agreements` (migration `20261227150000`): player, version
  and time. A guest who saves the account keeps it. It goes with the account.
- **Nobody is ever kept out.** The server only keeps and tells the answer
  (`apps/server/src/legal/terms-routes.ts`): apps 1.0 and 1.1 can't ask and play
  on. If the server doesn't answer within 5 seconds, the game opens and asks at
  the next start.
- **Never during a match:** a player with a match to go back to, or one being
  watched, is asked at the next start. An invite link waits for the yes, then
  joins.
- **Delete account** sits beside Log out, in the same red outline. It opens the
  form a suspended player's screen has (`screens/gate-deletion.ts`), and Cancel
  comes back to the panel.

## 7. Markets to check before launch

Open points for the owner, not legal advice. None of the official pages opened
from this session, so what is below comes from search excerpts and has to be
read at the source.

- **Japan.** Paid game coins can count as a prepaid payment instrument under
  the Payment Services Act: an issuer notifies the authorities once unused paid
  balances pass 10 million yen on 31 March or 30 September. How that applies to
  a developer outside Japan is the question to ask. A seller's name and address
  may also have to be shown (the Act on Specified Commercial Transactions; not
  looked up). Source: the Financial Services Agency's
  [leaflet for game companies](https://www.fsa.go.jp/en/press_releases/pamphlet/2019game.en.pdf)
  and [the Act](https://www.japaneselawtranslation.go.jp/en/laws/view/3078/en).
- **South Korea.** Since 23 October 2025 large overseas game companies must name
  a local agent. The threshold reported is 1 trillion won of yearly revenue or
  1,000 downloads a day, so watch the downloads. That may not be the whole list:
  law-firm pages speak of three criteria. A further change, passed on 1 October
  2026, adds duties toward players (preventing harm, handling complaints); law
  firms give April 2027 as its start, one of them 21 April. Rules on refunding
  paid items (withdrawal within days, unused balances, a closing game) were not
  confirmed. Sources: the
  [Ministry of Culture, Sports and Tourism](https://www.mcst.go.kr/english/policy/pressView.jsp?pSeq=515),
  [Chambers](https://chambers.com/practice-guides/guides/gaming-law-2026/south-korea/trends-and-developments)
  and [Yulchon](https://www.yulchon.com/en/resources/publications/newsletter-view/45444/page.do).
- **European Union.** The consumer authorities' principles on in-game
  currencies (21 March 2025, guidance and not law) ask for an item's price in
  real money beside its price in coins, and say a buyer keeps the right to
  withdraw for coins not yet used. Our Shop shows prices in coins only.
  Enforcement against several large companies was reported in October 2026.
  Source: the European Commission's
  [consumer protection pages](https://commission.europa.eu/live-work-travel-eu/consumer-rights-and-complaints/enforcement-consumer-protection/coordinated-actions/social-media-online-games-and-search-engines_en).
- **Norway, Iceland and Liechtenstein** follow much of the EU's consumer law,
  and the Norwegian Consumer Authority co-led the principles above, so they are
  left out with the EU (the coordinating session's check, 25 Dec 2026).
- **United Kingdom: not settled, so left out** (25 Dec 2026). The Consumer
  Contracts Regulations 2013 give 14 days to cancel digital content, unless the
  buyer agreed to get it at once and acknowledged losing that right
  ([regulation 37](https://www.legislation.gov.uk/uksi/2013/3134/regulation/37)).
  Apple's own UK paper says the same for its store
  ([right of withdrawal](https://apple.com/legal/internet-services/itunes/uk/rightofwithdrawal-uk.pdf)),
  but we found nothing that settles whether that covers the developer too. Nor
  did we find anything from the Competition and Markets Authority on in-game
  currency as such; the older
  [principles for online and app-based games](https://www.gov.uk/government/publications/principles-for-online-and-app-based-games)
  (2014) ask for clear prices. The Founder pack stays on sale there (the owner,
  25 Dec 2026): the same question for a lawyer.
- **Switzerland: on sale.** Swiss law has no general right to cancel an online
  purchase
  ([the government's page for small businesses](https://www.kmu.admin.ch/en/what-is-a-cancellation-right),
  [CMS](https://cms.law/en/che/publication/navigating-swiss-consumer-law-essential-insights-for-legal-professionals)).
  Nothing was found on in-game currency.
- **China mainland** stays off, as today (app-store-listing.md, section 9).

### The countries left out, and the clicks

[coin-packs-owner-steps.md](coin-packs-owner-steps.md), "Các nước bỏ chọn": 33 of
Apple's 175 (the 27 of the European Union, Norway, Iceland, the United Kingdom,
Japan, South Korea, and mainland China, where the game isn't), so **142 of 175**
stay. Liechtenstein isn't in Apple's list (read on 26 Dec 2026), so there is
nothing to untick for it.

**How it works in the game:** it knows no country. Apple gives a player no price
for a product that isn't sold in their country, and the game hides what has no
price. The country is that of the player's Apple Account, not where they are.
The server has no switch by country: `COIN_PACKS_ENABLED` is on or off for
everyone. The 27 countries were checked against Unicode's country data on 25
Dec 2026 (the EU's own page didn't open from here).

## 8. Words to approve

A yes or a change to each of these:

1. The day the new prices start, and the mail: some days before, on the day or
   none, and its words (section 1).
2. The Terms page, its rules and what is open in it (section 6), and the changes
   to the privacy policy (section 4).
3. The products' names, the listing line, the reviewer's notes and the
   privacy and support lines (sections 2 to 5).
4. The two lines on refunds and on deleting an account (section 5).

## 9. Bought coins and earned coins

Built on 25 Dec 2026, as proposed: a refund takes back only coins that were
bought, with earned coins spent first. How it works, and what to do when a
ledger doesn't add up: [coin-packs.md](coin-packs.md), "Refunds".

| Example: 3,000 earned, buys 12,000, spends 4,000, earns 500, refund |  Coins |
| ------------------------------------------------------------------- | -----: |
| Balance before the refund                                           | 11,500 |
| Of it, bought                                                       | 11,000 |
| Taken back                                                          | 11,000 |
| Left to the player                                                  |    500 |

Earned first leaves little to gain from buying, spending and asking for the
money back. Its cost: more of a balance counts as bought and unspent, which
matters where the law looks at unspent paid coins (Japan's threshold, section
7).
