# Cúp Cuối Tuần (Weekend Cup), 4/12/2026

> **Tóm tắt:** Giải đấu mini cuối tuần (đề xuất ở `docs/mythic-shards.md` mục 10) là **một bảng điểm**, không phải nhánh loại trực tiếp: mọi trận với
> người trong **Golden Hour** (thứ Sáu đến Chủ nhật, 6–9 giờ tối giờ Pacific)
> đều cho điểm, thắng 3, thua 1. Hết Golden Hour tối Chủ nhật thì bảng chốt
> và trả thưởng: hạng 1 được 600 xu, 30 Void Shards, danh hiệu **Weekend
> Champion** và **khung Weekend Cup** (Legendary, không bán); hạng 2 400 xu
> và 20 mảnh; hạng 3 250 xu và 15 mảnh; mọi người khác đủ 3 trận được 75 xu.
> Không tiền thật. Migration `20261204120000_weekend_cup.sql` (Cup) và
> `20261205130000_weekend_cup_prizes.sql` (thưởng mới, chủ game duyệt 4/12);
> con số dùng chung ở `WEEKEND_CUP` (`packages/shared/src/weekend-cup.ts`).

Chỉ đọc số tổng hợp trên production (`SELECT` đếm và gộp, không tên, email
hay id người chơi). Cỡ mẫu rất nhỏ, nên các con số là **dấu hiệu**; phần chắc
chắn là luật trong code.

## 1. Số người chơi

Trận với người (`arena_matches.vs_bot = false`), giờ Pacific, 6 tuần đến 4/12:

| Tuần (thứ Sáu) | Trận PvP cả tuần | Người chơi PvP | Trận PvP T6–CN | Người T6–CN | Trận trong 6–9 PM T6–CN |
| -------------- | ---------------: | -------------: | -------------: | ----------: | ----------------------: |
| 6/11           |               15 |              3 |              1 |           2 |                       0 |
| 13/11          |               48 |              3 |              0 |           0 |                       0 |
| 20/11          |                6 |              3 |              2 |           2 |                       0 |
| 27/11          |                1 |              2 |              0 |           0 |                       0 |

- 28 ngày: **70 trận PvP** (51 duel, 19 FFA), 164 trận bot; 10 tài khoản có
  hoạt động trong 7 ngày, 18 trong 28 ngày.
- PvP dồn thành vài buổi (thứ Ba 1 PM và 6 PM, thứ Năm 6 PM), lúc nhiều nhất
  khoảng 22 trận trong một giờ, của 2–3 người.
- Golden Hour được duyệt ngày 1/12, nên **chưa có cuối tuần Golden Hour nào**
  trong số liệu; tối nay (thứ Sáu 4/12) là lần đầu.

## 2. Vì sao là bảng điểm

| Thể thức                                  | Cần gì                                  | Với 2–3 người PvP mỗi tuần                                                                                                |
| ----------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Nhánh loại trực tiếp 8 người              | 8 người online cùng lúc, đúng giờ       | Không bao giờ đủ.                                                                                                         |
| Nhánh nhỏ 4 người, bot lấp chỗ            | 4 người, hoặc bot                       | Thường chỉ 2 người: nửa nhánh là bot. Trận có bot không tính PvP (luật hiện tại), nên thắng bot không có ý nghĩa thi đấu. |
| **Bảng điểm trong Golden Hour** (đã chọn) | 2 người online cùng lúc là có trận tính | Chạy được ngay; thêm người thì bảng sôi hơn, không cần đổi luật.                                                          |

Bảng điểm cũng **dồn người vào Golden Hour**, đúng mục đích của Golden Hour:
ai muốn lên bảng phải vào đúng giờ đó. Khi đủ đông (khoảng 8 người online cùng
lúc trong Golden Hour, đều đặn), có thể thêm nhánh chung kết tối Chủ nhật cho
4 người đầu bảng; trước đó thì không.

## 3. Luật

| Luật              | Chốt                                                                                                                             | Vì sao                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Khi nào           | Golden Hour T6, T7, CN (6–9 PM PT). Tuần đặt tên theo thứ Sáu.                                                                   | Trùng Golden Hour: một giờ duy nhất để nhớ, nhân đôi xu và mảnh cùng lúc.               |
| Trận nào tính     | Như chuỗi thắng: tài khoản thật, không bị khoá, trận chỉ có người (không bot), chơi ≥ 20 giây, không bỏ trận. Không tính arcade. | Một bộ điều kiện cho cả streak, rival và Cup: người chơi không phải học thêm luật.      |
| Điểm              | Thắng 3, thua 1. FFA: chỉ hạng nhất là thắng.                                                                                    | Thua vẫn có điểm để người mới không nản; thắng gấp ba nên giỏi vẫn lên đầu.             |
| Cấp tối thiểu     | Cấp 6 (Ranks mở ở cấp 6, tab Cup nằm trong Ranks).                                                                               | Tài khoản phụ mới tạo không ghi điểm ngay.                                              |
| Cùng một đối thủ  | Tối đa **3 trận mỗi cuối tuần** được tính với cùng một người.                                                                    | Chống hai tài khoản đánh cho nhau (mục 5).                                              |
| Tổng số trận tính | Tối đa 15 mỗi cuối tuần.                                                                                                         | ≈ 15 trận có xu mỗi ngày, cỡ 45 phút PvP; không ai cày cả đêm.                          |
| Được xếp hạng     | Đủ **3 trận tính**. Ai ít hơn vẫn hiện trên bảng, không có hạng.                                                                 | Một trận thắng may không giành được cúp.                                                |
| Hoà điểm          | Nhiều trận thắng hơn, rồi ít trận hơn, rồi ai đạt điểm đó trước.                                                                 | Thưởng hiệu suất, không thưởng cày.                                                     |
| Trả thưởng        | 10 phút sau 9 PM Chủ nhật (biên nhận trễ), ở lần đầu có người mở game hoặc Ranks → Cup.                                          | Không cần cron; mỗi cuối tuần chỉ trả một lần (`arena_cup_settled`), mỗi người một lần. |

## 4. Phần thưởng, so với kinh tế hiện tại

Bảng chủ game duyệt ngày 4/12 (bảng đầu tiên trả hạng 1 có 300 xu: ít hơn
chính các trận Golden Hour đã trả, và chỉ ~5 % một skin Legendary):

| Hạng               |                     Xu |        Void Shards | Khác                                            |
| ------------------ | ---------------------: | -----------------: | ----------------------------------------------- |
| 1                  |                    600 |                 30 | Weekend Champion (Epic) + khung **Weekend Cup** |
| 2                  |                    400 |                 20 |                                                 |
| 3                  |                    250 |                 15 |                                                 |
| Còn lại, đủ 3 trận |                     75 |                  0 |                                                 |
| _Trước (#859)_     | _300 / 200 / 120 / 50_ | _20 / 10 / 10 / 0_ | _danh hiệu_                                     |

**Áp từ cuối tuần nào:** một cuối tuần trả theo luật đang chạy lúc nó được
chốt (10 phút sau 9 PM Chủ nhật PT, lần đầu có người mở game hoặc Ranks →
Cup). Migration chạy khi PR vào `main`, nên merge trước **9 PM PT Chủ nhật
6/12** thì cuối tuần 4–6/12 (Cup đầu tiên) trả theo bảng mới.

**Cùng thời gian đó đã trả bao nhiêu** (`docs/pvp-rewards.md`: thắng 20 xu,
thua 10, trận ~3 phút; Golden Hour nhân đôi):

| Trong Golden Hour                          | Xu từ trận | Cup thêm (hạng 1 / 2 / 3 / còn lại) | Cup so với trận            |
| ------------------------------------------ | ---------: | ----------------------------------- | -------------------------- |
| 15 trận tính điểm (~45 phút), thắng nửa    |        450 | 600 / 400 / 250 / 75                | 133 % / 89 % / 56 % / 17 % |
| 3 trận, mức tối thiểu để có hạng (~9 phút) |         90 | 600 / 400 / 250 / 75                | 6,7× / 4,4× / 2,8× / 83 %  |

- Hạng 1 giờ **trả hơn các trận đã đánh để giành nó** (600 > 450): đó là mục
  tiêu, không còn là "thêm chút". Hạng 2 gần bằng (89 %). Trước đây hạng 1
  chỉ bằng 67 % (300/450).
- Golden Hour cả trận lẫn Cup: ~10 xu/phút từ trận, cộng thưởng hạng 1 ≈
  **23 xu/phút** cho 45 phút (1.050 / 45), so với Plaza 4–6 và nhiệm vụ Lobby
  7–8 xu/phút. Đúng ý: cuối tuần vào giờ là cách kiếm tốt nhất trong tuần,
  nhưng chỉ 3 tối, tối đa 15 trận được tính.
- **Mua được gì:** 600 xu ≈ 11 % skin Legendary (5.500), 17 % skin Epic
  (3.500); cộng 450 xu từ trận ≈ 19 % một Legendary sau một cuối tuần. 30
  mảnh = 10 % một Mythical (300), gấp đôi trần PvP một ngày (15), sau raid
  (50/ngày, vẫn là nguồn chính).
- **Ai nhận, bao lâu một lần:** với 2–3 người PvP mỗi tuần, gần như ai đủ 3
  trận cũng vào top 3. Người mới vẫn được 250–400 xu nếu chịu vào giờ;
  người giỏi lấy 600 và khung. Mỗi cuối tuần 3 người đủ điều kiện trả tối đa
  1.250 xu (trước 620), ≈ 23 % số xu cả game kiếm mỗi tuần (~5.500). 0 lần
  mua bằng xu trong Shop từ 21/11, ví trung vị ~300: chưa có lạm phát; thêm xu
  ở đây giúp người chơi tới được món đầu tiên.
- **"Còn lại" 75 xu:** chỉ có ý nghĩa khi đông hơn 3 người; 3 trận tối thiểu
  được +83 % so với tiền trận, đủ để kéo người vào giờ mà không đáng để cày.
- **Thứ chỉ Cup có:** khung **Weekend Cup** (`weekend-cup-frame`): vòng
  nguyệt quế vàng hai tông kiểu Poster, viền mực đậm, ruy băng đỏ, chiếc cúp
  trên đỉnh và hai ngôi sao. Không bán trong Shop, ai cũng thấy quanh ảnh
  đại diện (Lobby, bạn bè, raid, phòng chờ). Thắng lại không cấp trùng (đã
  có thì giữ, vẫn nhận xu và mảnh).
- **Khung Legendary, danh hiệu vẫn Epic:** khung hiện trên mọi ảnh đại diện,
  nên phải vượt khung đắt nhất Shop bán được (Crown, Epic, 1.280 xu) và khác
  hẳn khung Laurel bán 800 xu (Rare, vòng vàng mảnh), để đọc là "chiến lợi
  phẩm" chứ không phải món mua. Mỗi cuối tuần chỉ một người có thể nhận.
  Danh hiệu giữ Epic như #859 (sân còn nhỏ).
- Mảnh đi vào **tướng chơi nhiều nhất trong Cup** còn nhận được mảnh (chưa có
  Mythical, chưa đủ 300); không có trần ngày (một lần mỗi tuần).
- **So với các phần thưởng khác:** bậc Spark trên thang hạng 100 xu (một lần),
  thưởng mùa Prism 250 xu/tháng, truy nã tối đa 150 xu/ngày. Hạng 1 Cup giờ
  là phần thưởng định kỳ lớn nhất cho PvP, đúng vai "đích của cuối tuần".

## 5. Chống gian lận

**Hai tài khoản đánh cho nhau** (một người hai máy, hay hai bạn):

- Mỗi cặp chỉ 3 trận/cuối tuần → mỗi tài khoản tối đa 9 điểm (luôn thắng) từ
  cặp đó; để đủ 15 trận phải gặp ít nhất 5 người khác nhau.
- Tài khoản phụ phải lên cấp 6 trước (750 XP: khoảng 8 trận thắng người hay
  30 trận bot).
- Cặp gian lận tốt nhất được: hạng 1 và 2 = 1.000 xu và 50 mảnh mỗi cuối tuần
  cho hai tài khoản (trước 500 và 30), và khung một lần. Với sân 2–3 người,
  một cặp chỉ cần 3 trận mỗi bên để giành cả hai hạng. Nhưng cũng cặp đó đánh
  15 trận có xu mỗi tối Golden Hour đã được ~900 xu/tối cho hai tài khoản
  (thắng 40, thua 20) theo luật hiện có, ~2.700 xu một cuối tuần; Cup thêm
  ~37 %. Danh hiệu và khung chỉ cấp một lần mỗi tài khoản, nên cày lại không
  được thêm gì để khoe.
- Admin khoá tài khoản (`suspended`) thì điểm biến mất khỏi bảng và không nhận
  thưởng.
- Server chấm điểm từ biên nhận trận của game server (service role); máy người
  chơi không gửi điểm được. Mỗi biên nhận chỉ tính một lần.

Theo dõi (chỉ số đếm, không id):

```sql
-- Cặp gặp nhau nhiều nhất trong một cuối tuần Cup (chạm trần 3 là bình thường;
-- cùng một cặp chạm trần mọi tuần và ít gặp ai khác thì đáng xem).
select week, count(*) filter (where n >= 3) cap_pairs, count(*) pairs
  from (select week, player_id, o, count(*) n
          from arena_cup_seats, unnest(opponents) o group by 1, 2, 3) x
 group by 1 order by 1 desc;
-- Số người lên bảng và đủ điều kiện mỗi tuần
select week, count(*) players, count(*) filter (where place is not null) placed
  from arena_cup_results group by 1 order by 1 desc;
```

## 6. Người chơi thấy gì

- **Ranks → Cup** (tab thứ năm, sau Season): tên giải và đồng hồ ("Live · 1 h
  20 min left" trên nền vàng khi đang Golden Hour, "Next Golden Hour in 2 d
  6 h", hay "Final table" sau 9 PM Chủ nhật), dòng của bạn ("You're #2 · 13
  pts · pays 400 coins", hoặc còn mấy trận nữa để có hạng), bốn ô giải thưởng,
  nút **"#1 also gets"** (ảnh đại diện của bạn trong khung Weekend Cup, khung
  và danh hiệu; bấm SEE mở preview lớn như phần thưởng trên Road: khung quanh
  tướng của bạn, rarity Legendary, hạng 1 nhận gì, cách có, "không bán", và
  đã có hay chưa), bảng 10 người (huy chương cho 3 người đầu, người chưa đủ 3 trận ở cuối, không
  hạng), nhà vô địch tuần trước và phần thưởng của bạn, rồi luật.
- **Sau mỗi trận tính điểm:** thông báo nhỏ "+3 Cup points · 9 this weekend".
- **Thứ Hai (lần đầu mở game):** "Weekend Cup: #2 · +400 coins, +20 Void
  Shards" (hạng 1: "Weekend Cup champ! +600 coins, +30 Void Shards, and the
  Cup frame is yours"), một lần cho mỗi tuần trên mỗi máy.
- Khung nằm trong Wardrobe (Fighters → khung) như mọi khung đã sở hữu, nguồn
  ghi "Weekend Cup prize · 1st place".
- **Thông báo đẩy:** không thêm thông báo mới. Thông báo Golden Hour sẵn có
  (chỉ gửi tới máy đã bật game news, một lần mỗi Golden Hour) giờ nhắc luôn
  Cup: thứ Sáu "The Weekend Cup starts", thứ Bảy "Weekend Cup points are on
  too", Chủ nhật "Last night of the Weekend Cup". Ít thông báo hơn là ít người
  tắt game news hơn.
- Cả sáu ngôn ngữ (`i18n/areas/players`, `i18n/areas/welcome`,
  `i18n/areas/fighters`, `i18n/areas/shop` cho tên và mô tả khung). Tên
  danh hiệu và tên khung đi qua `titleName` và `cosmeticName` như mọi vật
  phẩm (#867).

## 7. Kỹ thuật

- `arena_cup_seats` (mỗi ghế được tính: tuần, người, biên nhận, tướng, thắng,
  điểm, danh sách đối thủ), `arena_cup_receipts` (biên nhận đã chấm),
  `arena_cup_settled` và `arena_cup_results` (tuần đã trả, mỗi người nhận gì).
- `arena_cup_step(p, t)`: gọi từ `arena_pvp_streak_step` (sau streak và
  rival), chỉ khi `arena_golden_hour(t)`.
- `arena_cup_table(week)`: bảng, hạng chỉ cho người đủ 3 trận.
- `arena_cup_settle()`: trả mọi tuần đã kết thúc mà chưa trả; gọi từ
  `arena_economy()` và `arena_weekend_cup()`. Từ `20261205130000` hạng 1 còn
  nhận khung (`arena_owned_items`, `on conflict do nothing`: thắng lại không
  trùng). Khung là một dòng `arena_shop_items` chỉ để thưởng (giá 0,
  `active = false`, `arena_buy_item` từ chối; không collection, nên
  `arena_collection_bonus` không cấp); id là `CUP_FRAME` ở
  `packages/shared/src/journey.ts`, hình ở `scripts/frame-art.mjs`
  (`frames/collection-cup-ring.svg`, `collection-cup-trophy.svg`).
- `arena_weekend_cup()` (người đăng nhập): bảng tuần này (tên và ảnh đại diện,
  không id), dòng của bạn, tuần trước. Server: `GET /api/cup`.
- `arena_economy()` thêm `cup` (điểm tuần này) và `cupLast` (giải gần nhất).
- `arena_cup_week` và `arena_cup_ends` khớp `cupWeek` và `weekendCup` ở client
  (test so cả hai, kể cả hai lần đổi giờ).

Test: `tests/integration/weekend-cup.test.ts` (luật trên cơ sở dữ liệu, số
thưởng so với `WEEKEND_CUP`, khung chỉ cho hạng 1, một lần, không bán),
`tests/unit/weekend-cup.test.ts` (đồng hồ, thông báo, tab Cup),
`tests/unit/golden-push.test.ts` (lời thông báo),
`tests/visual/weekend-cup.spec.ts` (tab Cup và preview khung ở 667×375,
844×390, 852×393 có Dynamic Island, 1440×900, và năm ngôn ngữ kia ở 667×375).

## 8. Xem lại khi nào

Sau 4 cuối tuần, hoặc khi có ~50 người chơi mỗi tuần:

- Dưới 3 người lên bảng mỗi tuần → giữ thể thức, cân nhắc thưởng thêm cho
  "đủ 3 trận" để kéo người vào giờ.
- Một cặp tài khoản giữ hạng 1 và 2 tuần này qua tuần khác mà ít gặp ai khác
  → yêu cầu đối thủ khác nhau để được xếp hạng (thưởng giờ đủ lớn để đáng
  cày).
- Từ 8 người online cùng lúc trong Golden Hour đều đặn → thêm chung kết nhánh
  4 người tối Chủ nhật.
- Cặp chạm trần 3 trận mọi tuần mà ít gặp người khác (truy vấn ở mục 5) → yêu
  cầu đối thủ khác nhau để được xếp hạng.
- Đổi số: migration mới thay `arena_cup_rule` **và** `WEEKEND_CUP` cùng lúc
  (test so hai bên).
