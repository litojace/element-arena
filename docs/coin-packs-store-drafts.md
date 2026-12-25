# Version 2.0: price notice and store drafts

**DRAFTS. Nothing here is sent, published, pasted or switched on.** The owner
decides on every line through the coordinating session. How the packs work:
[coin-packs.md](coin-packs.md).

## What the owner decided (25 Dec 2026)

1. **The new prices and the packs start on the day 2.0 comes out.** The notice
   reaches players at least two weeks before (section 1). Still the owner's:
   the date itself, and the yes on which an admin sends the mail. In App Store
   Connect, choose to release 2.0 by hand, so the day is ours and not the
   review's.
2. **A short Terms page is up before any pack is sold,** and a lawyer reads it
   first. The draft is written (section 6).
3. **On the first day the packs are sold in every country the game is in,
   except Japan, South Korea and the European Union,** until the law there is
   checked (section 7: the list and the clicks). The game stays in those
   countries, and its Shop simply has no Coins tab. The Founder pack keeps
   selling as now.

### The order this gives

The new prices have a start of their own: a moment the owner sets on the server
([coin-packs.md](coin-packs.md), "The day the new prices start"). Until then
2.0 shows and charges today's prices, on the website and in the app, so nothing
gets dearer when 2.0 is merged or while Apple reviews it. `{DATE}` in the notice
is the day of that moment, and it is the owner's to choose.

1. The Terms page goes up, read by the lawyer and approved.
2. 2.0 is merged. The website has it, at today's prices.
3. The countries of the five products are set (section 7). Then
   `COIN_PACKS_ENABLED` goes on, for Apple's reviewer (section 2), and the app
   is submitted.
4. The owner picks `{DATE}` and approves the notice. An admin sends the mail at
   least two weeks before `{DATE}`. It can go out before or after steps 2 and 3.
5. The owner sets `SHOP_PRICES_FROM` to that day (below). The best moment is
   the same restart as step 3; it has to be done before the day.
6. Apple approves. On `{DATE}` the owner releases 2.0 by hand, and at the moment
   set the new prices start everywhere at once: the website and every phone
   with 2.0, with nothing more to press. Phones still on 1.x keep today's
   prices until they are updated.

If Apple isn't done by `{DATE}`, move `SHOP_PRICES_FROM` later before that day
comes. A later day than the one in the mail costs a player nothing; an earlier
one would break the promise.

### Setting the day, on Render

1. Open dashboard.render.com, click the service **element-arena**, then
   **Environment** on the left, then **Edit** (if it shows) and **Add
   variable**.
2. Key: `SHOP_PRICES_FROM`. Value: the day and hour with the time zone, for
   example `2027-01-15T10:00:00-08:00` for 15 January 2027, 10 in the morning
   in California. Winter time ends in `-08:00`, summer time (14 March to 7
   November 2027) in `-07:00`.
3. Pick **Save and deploy**. The game server restarts once, so add
   `COIN_PACKS_ENABLED` in the same save when you can.
4. Check it: the log then has a line `shop-prices` with the moment in UTC
   (`2027-01-15T18:00:00.000Z` for the example). `not set` with a `problem`
   means a typing mistake: the prices then stay as they are.

A morning hour in California is `{DATE}` everywhere from Hawaii to Europe. In
Asia it is already evening or the next day, so nobody pays more before the day
the mail names. To stop it, delete the variable or set it to `off`; `on` starts
the new prices at once, without a day.

## 1. The notice before the prices go up

### Where it shows

- **System mail to everyone** ([system-mail.md](system-mail.md)), at least two
  weeks before `{DATE}`. The website and every app from 1.0 on have the System tab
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
- Not "everything costs more from {DATE}": an app still on 1.x keeps the old
  prices until it is updated, and what stays the same is said.
- Not "the price you see today": today's deal is another one tomorrow. Hence
  "prices stay just as they are".

### The words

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

## 6. The Terms page (legal text, English only)

**The draft:** [`apps/client/legal-drafts/terms.html`](../apps/client/legal-drafts/terms.html),
in the privacy page's look. It ends with the questions for the lawyer. Text
marked "[Open: …]" waits for the lawyer or the owner.

It is not in the game's build or on the website, and nothing links to it:
`tests/unit/legal-drafts.test.ts` checks the folders we serve, and
`scripts/verify-pwa.mjs` the finished build.

### Where its facts come from

| The page says                                               | Checked in                                                                                    |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| An independent developer in the United States; the email    | `privacy.html`, `support.html`                                                                |
| At least 13, asked by month and year of birth               | `age-gate.ts` (`MIN_AGE`)                                                                     |
| A guest account can't be recovered                          | `privacy.html`; `docs/accounts-setup.md`                                                      |
| Some names are turned down; a picture can be removed        | `name-filter.ts`; `arena_admin_avatar_photo`. There is no way to rename a player              |
| Coins have no expiry and can't be sent or cashed out        | Section 3's table                                                                             |
| Guests can't buy; one Founder pack per account              | `docs/coin-packs.md`, `docs/founder-pack.md`                                                  |
| Bonus coins arrive with the rest, and leave with a refund   | `coin-packs.ts`; `20261226130000_coin_packs.sql`                                              |
| A refund takes what the balance holds, never more, or later | The same migration, and `arena_iap_founder_revoke` for the Founder pack                       |
| Chat stops, suspension, deletion                            | `arena_admin_chat_ban`, `arena_admin_set_suspended` (coins stay), `arena_admin_delete_player` |
| A suspended player emails us to delete the account          | `authorize` in `apps/server/src/accounts.ts` refuses a suspended account every request        |

### New rules, which no page of ours says today

The owner and the lawyer approve these as rules, not only as words:

- By playing, a player agrees to the terms. (The game asks nobody to accept.)
- An account isn't sold, traded or given away.
- The "Playing fair" list: cheating, attacks, harassment, pretending to be
  someone else, contact details, ads and links.
- A player's name, picture and messages stay theirs, and we may store and show
  them to run the game.

### Left open on purpose

The legal name and address; what is owed for bought coins when we delete an
account; how long before closing the game we would say so and stop selling
coins; governing law, disputes and limits on liability.

Apple's own guide asks a developer who takes an In-App Purchase off sale to
announce it and stop promoting it at least 31 days before, so that players can
use up consumables
([Set availability for In-App Purchases](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-availability-for-in-app-purchases/)):
a floor for the notice before closing.

### To publish it, once the lawyer and the owner say yes

1. Fill in what is open. Take out the draft notice, the questions,
   `data-legal-draft` and the `noindex` line, and write the date.
2. Move it to `apps/client/public/terms.html`. Add `terms` to `PAGES` and to
   the link rule in `apps/site/tools/legal-pages.mjs`, run it, and add the page
   to the sitemap.
3. Link it from the footers of the website, the Privacy page and the Support
   page, and beside the privacy policy in the game.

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

### Các nước chưa bán gói xu, và cách bỏ chọn (CHƯA THỬ)

Chưa ai bấm thử các bước này. Tên nút lấy từ trang hướng dẫn của Apple
([Set availability for In-App Purchases](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-availability-for-in-app-purchases/),
đọc ngày 25 Dec 2026). App Store Connect có thể ghi tên nước hơi khác.

**Bỏ chọn 29 nước:**

- **Châu Á (2):** Japan (Nhật Bản), South Korea (Hàn Quốc, có thể ghi là
  "Korea, Republic of").
- **Liên minh châu Âu (27):** Austria (Áo), Belgium (Bỉ), Bulgaria, Croatia,
  Cyprus (Síp), Czechia (Séc, có thể ghi là "Czech Republic"), Denmark (Đan
  Mạch), Estonia, Finland (Phần Lan), France (Pháp), Germany (Đức), Greece (Hy
  Lạp), Hungary, Ireland, Italy (Ý), Latvia, Lithuania (Litva), Luxembourg,
  Malta, Netherlands (Hà Lan), Poland (Ba Lan), Portugal (Bồ Đào Nha),
  Romania, Slovakia, Slovenia, Spain (Tây Ban Nha), Sweden (Thụy Điển).

China mainland (Trung Quốc đại lục) cũng để trống: game không có ở đó.

**Vẫn bán:** United Kingdom (Anh), Norway (Na Uy), Iceland và Switzerland (Thụy
Sĩ) không thuộc Liên minh châu Âu. Luật ở đó có thể tương tự, nên đã có trong
danh sách hỏi luật sư.

**Làm lần lượt cho cả 5 gói** (`com.litojace.elementarena.coins.1` đến `.5`):

1. Vào App Store Connect → **Apps** → chọn TussleTails.
2. Ở cột bên trái, bấm **In-App Purchases**.
3. Bấm vào gói xu.
4. Ở mục **Availability**, bấm **Set Up Availability** (nếu đã đặt trước đó thì
   nút tên là **Edit**).
5. Chọn tất cả các nước, rồi bỏ chọn 29 nước ở trên và China mainland.
6. Bấm **Done**.
7. Mở lại gói đó, xem 29 nước ấy đã được bỏ chọn chưa, rồi mới sang gói tiếp
   theo.

**Đừng đổi gì ở Founder Pack:** gói này vẫn bán như hiện nay.

Sau này muốn bán thêm ở nước nào thì vào **Edit**, chọn thêm nước đó. Apple nói
thay đổi có hiệu lực ngay.

**How it works in the game:** it knows no country. Apple gives a player no price
for a product that isn't sold in their country, and the game hides what has no
price. The country is that of the player's Apple Account, not where they are.
The server has no switch by country: `COIN_PACKS_ENABLED` is on or off for
everyone. The 27 countries were checked against Unicode's country data on 25
Dec 2026 (the EU's own page didn't open from here).

## 8. Words to approve

A yes or a change to each of these:

1. The day the new prices start, the notice's words, and whether the mail
   alone is enough (section 1).
2. The products' names, the listing line, the reviewer's notes and the
   privacy and support lines (sections 2 to 5).
3. The two lines on refunds and on deleting an account (section 5).
