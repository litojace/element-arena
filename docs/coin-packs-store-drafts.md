# Version 2.0: price notice and store drafts

**DRAFTS. Nothing here is approved, sent or pasted anywhere.** The owner
decides on every line through the coordinating session; the coordinator sets
the date. How the packs work: [coin-packs.md](coin-packs.md).

## Three questions for the owner

1. **On which day do the new prices start?** Recommended: the day 2.0 comes
   out, two weeks or more after the notice is mailed. In App Store Connect
   choose to release 2.0 by hand, so the day is yours and not the review's.
   Give the day and the notice can go out (section 1).
2. **Do we put up a Terms page before selling coins?** Recommended: yes, a
   short one beside the privacy policy, read by a lawyer first. There is none
   today, and coins that are bought raise questions it should answer: no cash
   value, refunds, a deleted account (section 6).
3. **Which countries sell the packs on the first day?** Recommended: every
   country the game is in except Japan, South Korea and the European Union;
   add each of those once its rules are checked. The game itself stays there,
   and its Shop simply has no Coins tab. What we know of those rules comes from
   search excerpts, not from the official pages (section 7).
   - **How:** the game knows no country; App Store Connect decides, product by
     product. In each of the five products, under **Availability**, click
     **Edit** and untick the countries. Apple then gives those players no
     price, and the game hides what has no price.
   - **The Founder Pack, 6,000 coins included, already sells for real money**
     wherever its own Availability allows (planned as the app's: everywhere
     but China mainland). So the same check covers it: leave it on sale while
     you check, or untick the same countries there too.

## 1. The notice before the prices go up

### Where it shows

- **System mail to everyone** ([system-mail.md](system-mail.md)), about two
  weeks before 2.0. The website and every app from 1.0 on have the System tab
  and read the mail in the player's language, so no release is needed. No
  gift. `audience: "all"`, `includeNew: true` (a new player saves up too),
  `hours` up to the day itself (60 days at most).
- **App 1.x can show the mail and nothing more.** A note in the Shop itself
  would need a new version of the app.
- **Optional, website only:** one calm line on the Shop's Today tab, as a
  small pull request to `main` of its own. Recommended only if the mail is
  read by few players (`GET /api/admin/mail` counts the reads).

### What it must not say

- Not "last chance" and no countdown: the owner asked for no pressure.
- Not "prices go up on {DATE}" for everyone: an app still on 1.x keeps the
  old prices until it is updated. Hence "until your game updates".

- The website and the browser game change prices the day 2.0 goes live, so
  "until your game updates to 2.0" is true for them as well.

### The words

Every item, rarity and currency word below is the one the Shop shows in that
language (`fighters.slot.*`, `fighters.rarity.*`, `misc.price.shards`,
compared on 25 Dec 2026).

`{DATE}` is written out by hand in each language when the date is set.
Titles are 3 to 60 characters and bodies at most 1,000 (`mail.ts`).

**English (en)**, title 27 characters, body 376

```notice
Shop prices change with 2.0

Heads up, savers! When version 2.0 lands on {DATE}, most skins, auras, entrances, victories and frames will cost more coins. An Epic skin, for example, goes from 3,500 to 4,000.

What stays the same: Common skins, pets, Void Shards and the coins you earn. Everything you own stays yours.

Been eyeing something? Until your game updates to 2.0, you pay the price you see today.
```

**Vietnamese (vi)**, title 29 characters, body 412

```notice
Giá trong Shop đổi từ bản 2.0

Chào bạn! Khi bản 2.0 ra mắt vào {DATE}, phần lớn skin, hào quang, hiệu ứng ra sân, hiệu ứng kết màn và khung sẽ cần nhiều xu hơn. Ví dụ, một skin Sử thi sẽ từ 3.500 lên 4.000 xu.

Những thứ vẫn giữ nguyên: skin Thường, thú cưng, Mảnh Hư Không và số xu bạn kiếm được. Món nào bạn đang có thì vẫn là của bạn.

Bạn đang để mắt tới món nào? Khi game của bạn chưa lên bản 2.0, bạn vẫn mua theo giá đang thấy hôm nay.
```

**Spanish (es)**, title 43 characters, body 445

```notice
Los precios de la Tienda cambian con la 2.0

¡Aviso para quienes ahorran! Cuando llegue la versión 2.0 el {DATE}, la mayoría de skins, auras, entradas, victorias y marcos costarán más monedas. Por ejemplo, una skin Épica pasará de 3500 a 4000.

Lo que sigue igual: las skins Comunes, las mascotas, los Fragmentos del Vacío y las monedas que ganas. Todo lo que tienes sigue siendo tuyo.

¿Le tienes echado el ojo a algo? Hasta que tu juego se actualice a la 2.0, pagas el precio que ves hoy.
```

**Simplified Chinese (zh-Hans)**, title 15 characters, body 169

```notice
2.0 版本起，商店价格有调整

攒金币的朋友们注意啦！2.0 版本将于 {DATE} 上线，届时大部分皮肤、光环、登场、胜利和头像框需要更多金币。例如，史诗皮肤将从 3,500 金币调整为 4,000 金币。

不变的有：普通皮肤、宠物、虚空碎片，以及你赚到的金币。你已拥有的一切仍然是你的。

有心仪的东西吗？在你的游戏更新到 2.0 之前，价格都和你今天看到的一样。
```

**Japanese (ja)**, title 17 characters, body 213

```notice
2.0でショップの価格が変わります

コインをためているみんなへ！{DATE}のバージョン2.0から、ほとんどのスキン、オーラ、登場、勝利、フレームの価格が上がります。たとえばエピックスキンは3,500コインから4,000コインになります。

変わらないもの：コモンスキン、ペット、虚空のカケラ、そしてもらえるコインの量。持っているものは、これからもずっとあなたのものです。

気になるアイテムがある？ゲームを2.0に更新するまでは、今日見えている価格のままです。
```

**Korean (ko)**, title 17 characters, body 227

```notice
2.0부터 상점 가격이 바뀌어요

코인 모으는 분들, 주목! {DATE}에 2.0 버전이 나오면 대부분의 스킨, 오라, 등장, 피날레, 프레임에 코인이 더 필요해요. 예를 들어 영웅 스킨은 3,500코인에서 4,000코인이 돼요.

그대로인 것: 일반 스킨, 펫, 공허의 조각, 그리고 여러분이 버는 코인이에요. 이미 가진 건 계속 여러분 거예요.

눈여겨본 게 있나요? 게임을 2.0으로 업데이트하기 전까지는 오늘 보이는 가격 그대로예요.
```

## 2. The five products

Apple allows a display name of 2 to 30 characters, a description of up to 45
and review notes of up to 4,000
([In-App Purchase information](https://developer.apple.com/help/app-store-connect/reference/in-app-purchase-information/)).
An older Apple page, on product pages, says 35 and 55; these fit both. Google
Play allows 55 and 200, and recommends names of 25 or fewer
([Create an in-app product](https://support.google.com/googleplay/android-developer/answer/1153481?hl=en)).
Read through a search on 25 Dec 2026, not tried in either console: the live
form decides.

Type: **Consumable**. The names say what you get and nothing about the
picture, so they hold whichever art is picked.

| Product ID                          | Price (US) | Display name (length) | Description (length)                            |
| ----------------------------------- | ---------: | --------------------- | ----------------------------------------------- |
| `com.litojace.elementarena.coins.1` |      $1.99 | 1,100 Coins (11)      | 1,100 coins to spend in the in-game Shop. (41)  |
| `com.litojace.elementarena.coins.2` |      $4.99 | 2,900 Coins (11)      | 2,900 coins to spend in the in-game Shop. (41)  |
| `com.litojace.elementarena.coins.3` |      $9.99 | 6,000 Coins (11)      | 6,000 coins to spend in the in-game Shop. (41)  |
| `com.litojace.elementarena.coins.4` |     $19.99 | 12,500 Coins (12)     | 12,500 coins to spend in the in-game Shop. (42) |
| `com.litojace.elementarena.coins.5` |     $49.99 | 36,000 Coins (12)     | 36,000 coins to spend in the in-game Shop. (42) |

### What the owner does in App Store Connect, when the time comes

1. Create the five products above as Consumable. A product ID can't be used
   again once taken, so copy them exactly.
2. Family Sharing: leave off.
3. Add the review screenshot (made from the final screen) and the review note
   below to each.
4. Add all five to version 2.0 before submitting it.
5. The server notification address stays the one the Founder Pack uses.
6. Turn the packs on yourself, on Render, before you press Submit for Review,
   or the reviewer finds no packs:
   1. Open dashboard.render.com and click the service **element-arena**.
   2. Click **Environment** on the left.
   3. Under Environment Variables click **Edit** (if it shows), then **Add
      variable**.
   4. Key: `COIN_PACKS_ENABLED`. Value: `on`.
   5. In the menu of the save button pick **Save and deploy**. The game
      server restarts once.

   Do this only after 2.0's server is live. It is safe before Apple has
   approved 2.0: apps 1.0 and 1.1 have no code for the packs and the website
   sells nothing, so nobody but the reviewer and testers sees them. To take
   them off sale, set the value to `off` the same way: a purchase already
   paid for is still delivered. (Render's page
   [Environment Variables](https://render.com/docs/configure-environment-variables),
   read through a search: a button may be named a little differently.)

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
1. Founder Pack (Non-Consumable, com.litojace.elementarena.founder), once per account, unchanged since version 1.1.
2. Five coin packs (Consumable, com.litojace.elementarena.coins.1 to .5): 1,100, 2,900, 6,000, 12,500 and 36,000 in-game coins. They can be bought more than once.

To find them: log in with the demo account, then in the Lobby tap Shop, then the last tab, Coins (until it is opened, on a small phone in some languages the tab shows only its coin icon). When an item costs more coins than the player has, a "Buy coins" button leads to the same place.

- Each tile shows a base amount and, from the second pack on, a bonus on top ("5,500" and "+500"); the product's name is their sum (6,000 Coins), and that sum is what arrives. The bonus is a permanent part of the pack, not a limited offer. Nothing is random.
- In the sandbox an account is credited for up to 10 packs a day.
- Coins buy skins and other looks, pets and Lobby dens. They never expire and can't be traded, sent to another player or cashed out.
- A pet can help in fights against bots and bosses, never against people.
- Coins arrive as soon as our server has checked the purchase with the App Store. If the connection drops, the purchase is kept and delivered the next time the player signs in.
- Coin packs are consumable, so there is nothing to restore: the balance is kept with the player's account and is there on every device. "Restore purchases" is for the Founder Pack.
- Guests can't buy: they are asked to save their account first, so a purchase is never lost.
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

Two lines name the Founder pack alone:

- "Only if you buy the Founder pack in the iPhone or Android app." →
  "Only if you buy the Founder pack or coins in the iPhone or Android app."
- "**Apple and Google**, only if you buy the Founder pack: …" →
  "**Apple and Google**, only if you buy the Founder pack or coins: …"

What is kept about a purchase is the same as for the Founder pack.

## 5. Support page

"Can I buy coins with money?" says "Only in one way". Proposed:

> Yes, in the iPhone app (and the Android app once it's out). There are five
> **coin packs**, which you can buy as often as you like, and the **Founder
> pack**, a one-time supporter pack with 6,000 coins plus the Founder frame,
> aura and title, which nothing else gives. Prices are shown in your store's
> currency. You can also earn coins by playing, and against other players
> nothing you can buy gives an edge. The website and the browser game sell
> nothing.

A new question, "I bought coins and they aren't here":

> Close the game, open it again and sign in to the account you bought them
> with: a purchase that couldn't be delivered is sent again. Still missing?
> Email privacy@tussletails.com with your player name and the receipt from
> Apple or Google. Refunds go through the store you paid.

And "What happens to my coins after a refund?":

> The coins from that pack leave your balance. If you have already spent some
> of them, coins you earned before the refund can go too, up to the size of
> the pack. Your balance stops at zero: it never goes below, and we never take
> coins you earn afterwards. You can go on playing and buying as usual.

(As built: coins carry no mark of where they came from.)

### Deleting the account (in the game, English only)

The dialog already says that coins go with the account. For a player who ever
bought a coin pack, one more line, shown the way the Founder pack's is:

> Coins you bought are deleted with your account and can't be restored or moved
> to another one. Deleting your account doesn't refund a purchase: refunds go
> through Apple or Google.

**Not in the game yet:** it waits for the owner's yes.

These change with 2.0, not before: until then they would be untrue.

## 6. Terms for coins (legal text, English only)

**We have no Terms page today.** The repo has a privacy policy and a support
page and no terms, and no note of a license agreement of our own in App Store
Connect. Apple says its standard license agreement then applies to the app
([Provide a custom license agreement](https://developer.apple.com/help/app-store-connect/manage-app-information/provide-a-custom-license-agreement)).
Whether it says anything about a game's own currency is **not checked** (the
page can't be opened from here). Google Play and the website have no such
default that we know of.

Proposed: a short Terms page beside the privacy policy, linked from the
website's footer and the Support page, with at least these lines. A lawyer
should read them before they go out.

> **Coins and game items.** Coins, Void Shards, skins, pets and other items in
> TussleTails are licensed to you, not sold: you may use them inside the game,
> for yourself, for as long as you have your account and the game is running.
>
> **No cash value.** They are not money. They can't be exchanged for money,
> sold, or sent to another player or account.
>
> **Bought coins don't expire** while your account exists.
>
> **Payments and refunds.** Purchases in the app are charged by Apple or
> Google, and refunds go through them under their rules. When a purchase is
> refunded, its coins or items leave your account. If you have spent some of
> the coins, we take what is left, up to that amount, and your balance never
> goes below zero.
>
> **Deleting your account** deletes its coins and items, bought ones included.
> They can't be restored or moved to another account, and deleting an account
> doesn't refund a purchase.
>
> **Changes.** We may change prices and add or rebalance items. A price change
> never takes away something you already have.
>
> **Your rights.** Nothing here limits the rights that the law where you live
> gives you.

One promise is left out on purpose, because only the owner can make it: how
long before closing the game we would tell players and stop selling coins.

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
- **China mainland** stays off, as today (app-store-listing.md, section 9).

If one of these can't be settled in time, the packs can be left out of that
country in App Store Connect while the game stays there: per product, under
Availability ([Set availability for In-App Purchases](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-availability-for-in-app-purchases/),
read through a search on 25 Dec 2026, not tried). Apple goes by the country of
the player's Apple Account, not by where the player is. The server has no
switch by country: `COIN_PACKS_ENABLED` is on or off for everyone.

## 8. Words to approve

Besides the three questions at the top, a yes or a change to each of these:

1. The notice's words, and whether the mail alone is enough (section 1).
2. The products' names, the listing line, the reviewer's notes and the
   privacy and support lines (sections 2 to 5).
3. The two lines on refunds and on deleting an account (section 5).
