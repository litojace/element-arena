# Cúp Cuối Tuần (Weekend Cup), 4/12/2026

> **Tóm tắt:** Giải đấu mini cuối tuần (đề xuất ở `docs/mythic-shards.md` mục 10) là **một bảng điểm**, không phải nhánh loại trực tiếp: mọi trận với
> người trong **Golden Hour** (thứ Sáu đến Chủ nhật, 6–9 giờ tối giờ Pacific)
> đều cho điểm, thắng 3, thua 1. Hết Golden Hour tối Chủ nhật thì bảng chốt
> và trả thưởng: hạng 1 được 300 xu, 20 Void Shards và danh hiệu **Weekend
> Champion**; hạng 2 200 xu và 10 mảnh; hạng 3 120 xu và 10 mảnh; mọi người
> khác đủ 3 trận được 50 xu. Không tiền thật. Migration
> `20261204120000_weekend_cup.sql`; con số dùng chung ở `WEEKEND_CUP`
> (`packages/shared/src/weekend-cup.ts`).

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

| Hạng               |  Xu | Void Shards | Danh hiệu               |
| ------------------ | --: | ----------: | ----------------------- |
| 1                  | 300 |          20 | Weekend Champion (Epic) |
| 2                  | 200 |          10 |                         |
| 3                  | 120 |          10 |                         |
| Còn lại, đủ 3 trận |  50 |           0 |                         |

- Mảnh đi vào **tướng chơi nhiều nhất trong Cup** còn nhận được mảnh (chưa có
  Mythical, chưa đủ 300); không có trần ngày (một lần mỗi tuần).
- **So với thu nhập:** người chơi "vừa" kiếm ~530 xu/ngày, "nhiều" ~1.340
  (`docs/pvp-rewards.md`). 300 xu cho hạng nhất ≈ nửa ngày của người chơi vừa,
  ~8 % một tuần của họ. Cả game kiếm ~5.500 xu/tuần (21.837 trong 28 ngày);
  một cuối tuần có 3 người đủ điều kiện trả 620 xu (~11 %). 0 lần mua trong
  Shop từ 21/11, ví trung vị ~300: không có dấu hiệu lạm phát.
- **So với các phần thưởng khác:** bậc Spark trên thang hạng 100 xu (một lần),
  thưởng mùa Prism 250 xu/tháng, truy nã tối đa 150 xu/ngày. Cúp tuần ngang
  khoảng đó: đáng để vào giờ, không thay thế cày hàng ngày.
- **Mảnh:** 20 mảnh ≈ 7 % một Mythical, hơn một ngày trần PvP (15). Raid vẫn
  là nguồn chính (50/ngày), đúng ý chủ game.
- **Danh hiệu Epic, không Legendary:** sân còn nhỏ (2–3 người), thắng cúp
  chưa khó như Legendary (Nova trên thang hạng). Nâng bậc khi sân đông.

## 5. Chống gian lận

**Hai tài khoản đánh cho nhau** (một người hai máy, hay hai bạn):

- Mỗi cặp chỉ 3 trận/cuối tuần → mỗi tài khoản tối đa 9 điểm (luôn thắng) từ
  cặp đó; để đủ 15 trận phải gặp ít nhất 5 người khác nhau.
- Tài khoản phụ phải lên cấp 6 trước (750 XP: khoảng 8 trận thắng người hay
  30 trận bot).
- Cặp gian lận tốt nhất được: hạng 1 và 2 = 500 xu và 30 mảnh mỗi cuối tuần
  cho hai tài khoản. Cũng cặp đó đánh 15 trận có xu trong Golden Hour đã được
  tới 600 xu/ngày mỗi tài khoản theo luật hiện có, nên Cup thêm ít hơn những gì
  đã có thể cày.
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
  pts · pays 200 coins", hoặc còn mấy trận nữa để có hạng), bốn ô giải thưởng,
  bảng 10 người (huy chương cho 3 người đầu, người chưa đủ 3 trận ở cuối, không
  hạng), nhà vô địch tuần trước và phần thưởng của bạn, rồi luật.
- **Sau mỗi trận tính điểm:** thông báo nhỏ "+3 Cup points · 9 this weekend".
- **Thứ Hai (lần đầu mở game):** "Weekend Cup: #2 · +200 coins, +10 Void
  Shards", một lần cho mỗi tuần trên mỗi máy.
- **Thông báo đẩy:** không thêm thông báo mới. Thông báo Golden Hour sẵn có
  (chỉ gửi tới máy đã bật game news, một lần mỗi Golden Hour) giờ nhắc luôn
  Cup: thứ Sáu "The Weekend Cup starts", thứ Bảy "Weekend Cup points are on
  too", Chủ nhật "Last night of the Weekend Cup". Ít thông báo hơn là ít người
  tắt game news hơn.
- Cả sáu ngôn ngữ (`i18n/areas/players`, `i18n/areas/welcome`). Tên danh hiệu
  giữ nguyên như mọi danh hiệu.

## 7. Kỹ thuật

- `arena_cup_seats` (mỗi ghế được tính: tuần, người, biên nhận, tướng, thắng,
  điểm, danh sách đối thủ), `arena_cup_receipts` (biên nhận đã chấm),
  `arena_cup_settled` và `arena_cup_results` (tuần đã trả, mỗi người nhận gì).
- `arena_cup_step(p, t)`: gọi từ `arena_pvp_streak_step` (sau streak và
  rival), chỉ khi `arena_golden_hour(t)`.
- `arena_cup_table(week)`: bảng, hạng chỉ cho người đủ 3 trận.
- `arena_cup_settle()`: trả mọi tuần đã kết thúc mà chưa trả; gọi từ
  `arena_economy()` và `arena_weekend_cup()`.
- `arena_weekend_cup()` (người đăng nhập): bảng tuần này (tên và ảnh đại diện,
  không id), dòng của bạn, tuần trước. Server: `GET /api/cup`.
- `arena_economy()` thêm `cup` (điểm tuần này) và `cupLast` (giải gần nhất).
- `arena_cup_week` và `arena_cup_ends` khớp `cupWeek` và `weekendCup` ở client
  (test so cả hai, kể cả hai lần đổi giờ).

Test: `tests/integration/weekend-cup.test.ts` (luật trên cơ sở dữ liệu),
`tests/unit/weekend-cup.test.ts` (đồng hồ, thông báo, tab Cup),
`tests/unit/golden-push.test.ts` (lời thông báo),
`tests/visual/weekend-cup.spec.ts` (tab Cup ở 667×375, 844×390, 852×393 có
Dynamic Island, 1440×900, và năm ngôn ngữ kia ở 667×375).

## 8. Xem lại khi nào

Sau 4 cuối tuần, hoặc khi có ~50 người chơi mỗi tuần:

- Dưới 3 người lên bảng mỗi tuần → giữ thể thức, cân nhắc thưởng thêm cho
  "đủ 3 trận" để kéo người vào giờ.
- Từ 8 người online cùng lúc trong Golden Hour đều đặn → thêm chung kết nhánh
  4 người tối Chủ nhật.
- Cặp chạm trần 3 trận mọi tuần mà ít gặp người khác (truy vấn ở mục 5) → yêu
  cầu đối thủ khác nhau để được xếp hạng.
- Đổi số: migration mới thay `arena_cup_rule` **và** `WEEKEND_CUP` cùng lúc
  (test so hai bên).
