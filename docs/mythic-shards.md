# Mảnh Hư Không (Void Shards): cách mới để có Mythical (2/12/2026)

> **Tóm tắt:** (Số mảnh và nhịp đổi ngày 12/12: xem §11.) Mythical (bộ Void Knight, mỗi tướng một bộ) giờ **mở khoá bằng
> 300 Void Shards của chính tướng đó**, không cần xu và không cần Mythic Trial.
> Tướng gom mảnh khi được chơi: **raid là nguồn chính**, rồi Spire, rồi trận PvP.
> Chủ game muốn đổi Mythical sang mảnh ghép kiếm từ boss và Spire để người chơi
> đánh boss nhiều hơn, và giao cho session tự nghiên cứu và chốt các điểm còn
> mở (1/12). Migration `20261202090000_rewards_shards_golden_streaks.sql`; con số dùng
> chung ở `MYTHIC_SHARDS` (`packages/shared/src/shop.ts`).

Chỉ đọc số tổng hợp trên production (`SELECT`, không tên, email hay id người
chơi). Cỡ mẫu rất nhỏ, nên các con số dưới đây là **dấu hiệu**; phần chắc chắn là
luật trong code.

## 1. Trước thay đổi

- Mythical: **8.000 xu + Mythic Trial** (30 trận thắng người hoặc raid clear với
  tướng đó), rồi thức tỉnh bằng 25 và 75 trận thắng khi mặc.
- Ví trung vị khoảng 300 xu; không có lần mua nào trong Shop từ 21/11
  (`docs/pvp-rewards.md`).
- **Chưa người chơi thật nào có Mythical** (18 bộ hiện có đều thuộc tài khoản
  test). Trial: 62 dòng tiến độ, trung vị **2 trận thắng**, chỉ **1** dòng đạt 30.
- Raid (28 ngày): 56 lượt, mọi lượt đều Peril 3 (độ khó theo số sao của boss),
  trung vị **~95 giây** một lượt; **~2,2 lượt qua boss mỗi ngày có raid**.

Tức là Mythical gần như không với tới, và raid (nội dung đã làm rất kỹ) chưa có
lý do để quay lại sau khi lấy hết phần thưởng của boss.

## 2. Các điểm đã chốt, và vì sao

| Câu hỏi                      | Chốt                                                                                                                                       | Vì sao                                                                                                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Còn mua Mythical bằng xu?    | **Không.** 300 mảnh của tướng đó, 0 xu.                                                                                                    | Không ai mua được bằng xu (0 lần mua, ví ~300). Một đường duy nhất dễ hiểu hơn; xu vẫn còn chỗ tiêu (Common đến Legendary, Look).                                                                                      |
| Còn Mythic Trial?            | **Không, mảnh thay cho Trial.** Mảnh là của riêng từng tướng.                                                                              | Ý của Trial ("phải chơi giỏi tướng đó") vẫn còn: chỉ chơi tướng đó mới có mảnh của nó. Hai bức tường chồng nhau thì nản.                                                                                               |
| PvP có rơi mảnh?             | **Có, ít, có trần:** thắng 3, thua 1, tối đa 15/ngày. Bot không có.                                                                        | Raid là đường chính như chủ game muốn; người thích PvP vẫn tiến lên, nhưng chậm hơn hẳn (15 so với 50).                                                                                                                |
| Mảnh rơi ngẫu nhiên?         | **Không.** Số cố định, ghi rõ trên màn hình. Từ 26/12 có **một ngoại lệ do chủ game yêu cầu**: câu cá ở Plaza (1 mảnh, tối đa 4 một ngày). | Rơi ngẫu nhiên dễ nản. Nếu sau này bán mảnh bằng tiền thật thì dính luật "loot box" của App Store và Google Play (phải hỏi chủ game trước). Mảnh hiện không bán; ngày nào muốn bán thì phải xem lại cả mảnh từ câu cá. |
| Raid tính theo gì?           | **Số sao của boss:** 1★ 6, 2★ 8, 3★ 10; **+2 khi đánh nhóm** (2+ người).                                                                   | Mọi raid đều Peril 3, độ khó thật nằm ở số sao. Thưởng nhóm kéo bạn bè vào game.                                                                                                                                       |
| Thua raid?                   | **2 mảnh** nếu đánh được ít nhất 60 giây.                                                                                                  | Thua boss khó vẫn có chút tiến độ, ít nản; 60 giây để không "vào rồi thoát".                                                                                                                                           |
| Spire?                       | **Lần đầu qua mỗi tầng:** 2, tầng boss (10, 20…) 8. Không trần.                                                                            | Spire chỉ trả một lần mỗi tầng, nên không cần trần; 70 tầng cho tổng 182 mảnh, một phần thưởng lớn cho người leo xa.                                                                                                   |
| Trần mỗi ngày (giờ Pacific)? | **50 từ raid, 15 từ PvP.**                                                                                                                 | Không ai "cày" ra Mythical trong một tối; vẫn đủ rộng cho người chơi nhiều.                                                                                                                                            |
| Đủ 300 rồi, hoặc đã có?      | Tướng đó **ngừng gom** (thanh dừng ở 300; đã có Mythical thì không có nữa). Từ 12/12: tướng **còn gom** khi còn Mythical chưa có (§11).    | Đẩy người chơi sang tướng khác; không có mảnh "vô dụng" nằm đó.                                                                                                                                                        |
| Người đã cày Trial?          | **10 mảnh mỗi trận thắng Trial** (30 trận = đủ 300).                                                                                       | Không ai mất công sức đã bỏ ra.                                                                                                                                                                                        |
| Thức tỉnh?                   | **Giữ nguyên:** 25 và 75 trận thắng khi mặc (kể cả PvP), + 1 raid clear.                                                                   | Có Mythical từ boss, rồi muốn mặc nó đi PvP để thức tỉnh: nối PvE sang PvP.                                                                                                                                            |

## 3. Nhịp độ dự kiến

> **Đã đổi ngày 12/12** (chủ game muốn người chơi đều đặn mất khoảng 10 ngày
> cho một Mythical): số mảnh mới và nhịp mới ở §11. Bảng dưới là nhịp của
> ngày 2/12.

300 mảnh cho một Mythical:

| Kiểu người chơi                                  | Mảnh/ngày | Mythical đầu tiên |
| ------------------------------------------------ | --------: | ----------------- |
| Chơi nhiều (raid tới trần, PvP tới trần)         |        65 | ~5 ngày           |
| Đều đặn (3 lượt qua boss 2★, vài trận PvP)       |    ~24–30 | ~10–12 ngày       |
| Ít (1 lượt qua boss, vài trận PvP vài ngày/tuần) |       ~10 | ~1 tháng          |

Leo Spire lần đầu cho thêm tới 182 mảnh, nên người leo Spire có Mythical đầu
tiên sớm hơn. Có 18 Mythical, nên người chơi nhiều nhất vẫn còn mục tiêu nhiều
tháng.

**Đo lại** khi có khoảng 50 người chơi mỗi tuần trong 4 tuần: số Mythical được
mở mỗi tuần, số lượt raid mỗi ngày có raid (trước 2,2), tỉ lệ người chạm trần.
Muốn chỉnh thì đổi `arena_mythic_shard_rule` bằng migration mới **và**
`MYTHIC_SHARDS` cùng lúc (test so hai bên).

## 4. Người chơi thấy gì

- **Shop → Mythic Hall:** thẻ của mỗi Mythical ghi "◆ 120/300" thay cho giá;
  phần Stage I ghi số mảnh, có thanh tiến độ và trần hôm nay; đủ 300 thì nút
  **Unlock ◆ 300** (hộp xác nhận ghi mảnh còn lại sau khi mở). Hàng tướng trên
  điện thoại có chấm vàng cho tướng đã đủ mảnh.
- **Sau mỗi raid, tầng Spire hay trận PvP:** thông báo nhỏ "+10 Void Shards ·
  Voltkit 120/300" (và "Mythical ready to unlock" khi đủ).
- App cũ (chưa cập nhật) vẫn hiện Trial và giá 8.000 xu; bấm mua sẽ nhận câu
  "Collect 300 Void Shards with this champion first". Ít người chơi nên chấp
  nhận được.

## 5. Kỹ thuật

- `arena_mythic_shards` (mảnh mỗi tướng) và `arena_mythic_shard_ledger` (mỗi lần
  cấp, duy nhất theo người, tướng, lý do và biên nhận: không bao giờ cấp hai lần).
- `arena_grant_shards`: trần theo ngày, dừng ở 300, không cấp cho tướng đã có
  Mythical hoặc không có Mythical.
- `arena_record_activity` gọi bản cũ (`arena_record_activity_before_shards`) rồi
  cấp mảnh cho raid và trận PvP; server gửi thêm `boss` trong biên nhận raid để
  tính số sao (server cũ không gửi thì tính như 2★).
- Spire: trigger trên `arena_spire_claims` (mỗi tầng một lần).
- **Câu cá ở Plaza** (26/12/2026): cá câu được có thể kèm 1 mảnh, khoảng 20 con
  một mảnh, tối đa 4 mảnh một ngày, trung bình 1,5 mảnh cho 30 con, tức khoảng
  44 mảnh một tháng nếu ngày nào cũng câu đủ, so với 750 mảnh cho một Mythical
  (`PLAZA_FISH_PRIZE`; [plaza-economy.md](plaza-economy.md), "A prize with a
  catch").
- `arena_buy_item`: Mythical trừ 300 mảnh, không trừ xu; tài khoản admin mở miễn
  phí và ghi vào nhật ký admin như trước.
- `arena_economy` thêm `shards` và `shardsToday`.
- `arena_champion_wins` vẫn đếm (app cũ đọc nó là `trialWins`).

Test: `tests/integration/mythic-shards.test.ts` (luật trên cơ sở dữ liệu),
`tests/unit/mythic-shards.test.ts` (Shop và thông báo),
`tests/visual/mythic-shards.spec.ts` (Mythic Hall ở 667×375, 844×390, 1440×900).

## 6. Giờ Vàng (Golden Hour)

Chủ game duyệt đề xuất ngày 1/12. Mục đích là **dồn người chơi vào cùng
một giờ**: với ít người chơi, đây là cách để vào trận gặp người thật thay vì bot.

- **Thứ 6, 7, CN, 6–9 giờ tối giờ Pacific.** Shared: `GOLDEN_HOUR` trong
  `packages/shared/src/golden-hour.ts`. Database: `arena_golden_hour()`. Test
  so hai bên ở nhiều thời điểm, kể cả hai lần đổi giờ.
- **Trận với người được gấp đôi xu:** thêm một dòng `golden` bằng đúng số xu của
  dòng `pvp`. Chỉ áp dụng cho trận có xu, nên vẫn trong trần 15 trận có xu mỗi
  ngày.
- **Trận với người được gấp đôi mảnh:** thêm một lần cấp `golden`, có trần riêng
  30 mảnh mỗi ngày, cộng thêm vào trần 15 thường.
- Raid và Spire giữ nguyên. Raid vốn đã là nguồn mảnh chính, Giờ Vàng dành cho
  PvP.
- **Lobby:** một nhãn nhỏ hai dòng cạnh số xu ở thanh trên cùng, hiện từ 3
  tiếng trước khi bắt đầu ("Golden Hour / in 1:30", nền đen chữ vàng) và trong
  lúc diễn ra ("Golden Hour / 2× · 1:50", nền vàng). Trước đó nhãn nằm trên nút
  PLAY; chuyển đi ngày 31/12 vì đè lên thẻ Journey ở góc (`lobby/golden-tag.ts`).
  Bấm vào mở bảng thông tin (`lobby/golden-info.ts`): còn bao lâu, được gì, trận
  nào tính, giờ theo máy người chơi, Cúp Cuối Tuần (từ cấp 6) và nút CHƠI. Vệt
  sáng và ngôi sao nhỏ chạy theo nhịp của nút PLAY (`glint.ts`), tắt khi giảm
  chuyển động hoặc đồ hoạ Thấp.
  Mythic Hall ghi thêm số mảnh Giờ Vàng hôm nay.
- **Thông báo đẩy khi Giờ Vàng bắt đầu.** Chủ game đồng ý ("Có") ngày 1/12.
  Game server kiểm tra mỗi phút; khi Giờ Vàng bắt đầu thì gửi một thông báo
  ("TussleTails · Golden Hour") tới **các máy đã bật game news**, giống
  thông báo của Admin → Announce, nên người chơi tắt game news thì không nhận.
  Mỗi Giờ Vàng được "giành quyền gửi" trong database trước
  (`arena_claim_golden_push`, migration `20261202100000_golden_hour_push.sql`),
  nên hai server hay server khởi động lại cũng chỉ gửi một lần. Server nào bắt
  đầu chạy trễ hơn 30 phút sau giờ bắt đầu thì không gửi. Code:
  `GoldenHourPush` trong `apps/server/src/push.ts`. Hiện chỉ là thông báo
  web; app iOS chưa có khoá APNs nên chưa nhận.

## 7. Chuỗi thắng và truy nã

Chủ game duyệt đề xuất ngày 1/12. Ý tưởng lấy từ thể loại battle arena: người
thắng liên tiếp có cái để khoe, người khác có lý do để "săn" họ.

- **Chuỗi thắng:** thắng liên tiếp trận với người (có tài khoản, chơi 20 giây trở
  lên, không bỏ trận). Thua thì về 0. Lưu cả chuỗi dài nhất (`arena_pvp_streaks`).
  Mỗi biên nhận trận chỉ được tính một lần (`arena_pvp_streak_receipts`).
- **Truy nã:** chuỗi 3 trận trở lên là bị truy nã. Ai thắng người đó nhận
  **10 xu cho mỗi trận trong chuỗi của họ** (tối đa 50 xu một trận, tối đa 150 xu
  một ngày) và **số mảnh bằng độ dài chuỗi** (tối đa 5 một trận, tối đa 15 một
  ngày từ 6/12: trước đó mảnh truy nã không có trần ngày, xem
  [rewards-audit.md](rewards-audit.md)) cho tướng đang chơi.
  Trong trận 2v2 hay FFA, mỗi người thắng nhận phần thưởng theo chuỗi dài nhất
  trong số người thua. Shared: `BOUNTY`, `bountyFor` trong
  `packages/shared/src/shop.ts`; database: `arena_pvp_streak_step`.
- **Lobby:** chip "Streak 4" cạnh chip rank, hiện từ 2 trận thắng liên tiếp.
  Chip chuyển màu đỏ khi đang bị truy nã; di chuột vào thì thấy tiền truy nã.
- **Thông báo sau trận:** "Bounty claimed: +40 coins", hoặc "3 wins in a row!
  Bounty on you: 30 coins".
- **Ngọn lửa trên tên trong trận** (làm thêm ngày 1/12): người đang bị truy nã
  có "🔥4" sau tên trên bảng tên trong trận. Client gửi yêu cầu `streak` khi
  vào phòng, server tự đọc chuỗi thắng từ database bằng phiên của chính người
  chơi (`arena_my_pvp_streak`, migration `20261202120000_my_pvp_streak.sql`),
  không tin số client gửi lên. Chuỗi thắng đi cùng thông tin tĩnh của người
  chơi (`META_KEYS`, như flair Thông thạo), không gửi trong mỗi snapshot. Bảng
  tên chỉ ghi lại DOM khi chữ đổi. `battle-style-budget` và `match-flow-budget`
  đều qua.

## 8. Thưởng Thông thạo tướng (Mastery)

Chủ game duyệt đề xuất ngày 1/12. Huy hiệu Thông thạo đã có từ trước (Bronze
5 trận với một tướng, Silver 15, Gold 30, Crystal 60), nhưng chưa có thưởng.
Giờ mỗi bậc **trả một lần cho mỗi tướng**, ngay khi trận đạt bậc được ghi lại
(trigger trên `arena_match_players`):

| Bậc     | Thưởng                                                      |
| ------- | ----------------------------------------------------------- |
| Bronze  | 50 xu                                                       |
| Silver  | 100 xu + 10 Void Shards của tướng đó                        |
| Gold    | 150 xu + 20 Void Shards                                     |
| Crystal | 250 xu + 30 Void Shards + danh hiệu "‹Tướng› Master" (Epic) |

- Shared: `MASTERY_REWARDS` trong `packages/shared/src/accounts.ts`.
  Migration: `20261202093000_mastery_rewards.sql`. Danh hiệu ở bậc Epic, vì
  thời gian chơi kiếm được, không cần kỹ năng (`title-tier.ts`).
- **Trận đã chơi được trả bù:** ngày 1/12 có 8 người chơi với 24 tướng đạt
  Bronze và 9 tướng đạt Silver, tổng khoảng 2.100 xu và 90 mảnh.
- Ô Mastery trên màn kết quả trận ghi bậc tiếp theo trả gì ("Silver at 15:
  100 coins"), và trận vừa đạt bậc thì ghi "+50 coins".
- Tính trận với người và trận với bot Normal/Hard. Từ 5/12 (migration
  `20261206130000`) bot Easy không còn tính; mọi trận đã chơi trước đó vẫn
  tính. Mảnh của một bậc không vào được (tướng đã có Mythical, hoặc đủ 300)
  trả 5 xu mỗi mảnh ([rewards-audit.md](rewards-audit.md) 6.3–6.4).

## 9. Vinh danh sau trận

Làm ngày 1/12, theo yêu cầu "làm luôn những việc tiếp theo".

- **Cách vinh danh:** sau một trận có người thật (không có bot), gửi tin nhắn
  nhanh **GG** trong phòng là vinh danh mọi người chơi khác của trận đó.
  Không thêm nút nào: màn kết quả trên điện thoại đã đủ chật, còn GG vốn là
  cách người chơi nói "trận hay".
- **Server ghi lại:** `honorRoom` trong `server.ts` gọi `arena_give_honor`
  (migration `20261202130000_honors.sql`), chỉ khi trận đã kết thúc và đã có
  mã trận.
- **Giới hạn:** mỗi trận một lần cho mỗi cặp người. Mỗi người tặng tối đa 30
  lần một ngày (giờ Pacific). Không tự vinh danh mình được.
- **Người nhận được báo ngay:** "Kai said GG: +1 honor (7) · 3 more for 50 coins".
- **Mốc thưởng** (mỗi mốc một lần, `HONOR_REWARDS`): 10 lần được 50 xu; 25 lần
  được 100 xu; 50 lần được 150 xu và danh hiệu **Good Sport** (Rare).
- **Chưa làm:** hiện số lần được vinh danh trên thẻ người chơi.

## 10. Bước tiếp theo đã đề xuất (chưa làm)

1. Số lần được vinh danh trên thẻ người chơi (đã làm, migration
   `20261202140000`).
2. Đối thủ truyền kiếp (đã làm, `20261202150000`), pha hay nhất ngày trên màn
   LED ở Plaza (đã làm, `20261202160000`), giải đấu mini cuối tuần (đã làm
   4/12: bảng điểm trong Golden Hour, [docs/weekend-cup.md](weekend-cup.md)).

## 11. Nhịp mới: khoảng 30 ngày một Mythical (12/12/2026)

Chủ game (12/12) muốn có Mythical thứ hai và đặt nhịp: **khoảng 30 ngày một
Mythical cho người chơi đều đặn**, khoảng 10–12 ngày cho người chơi nhiều
(lúc đầu nói "khoảng 10 ngày", sau sửa lại). Áp dụng cho mọi Mythical (Void
Knight và bộ thứ hai, Goldmend, dùng chung luật mảnh). Cùng lúc chủ game
duyệt cách sở hữu bộ thứ hai: cùng Void Shards, cùng số mảnh mỗi bộ, mở bộ
nào trước cũng được, tướng **còn gom mảnh khi còn Mythical chưa có**
([goldmend/PROPOSAL.md](goldmend/PROPOSAL.md)). Trước đây
`arena_grant_shards` ngừng gom ngay khi có một Mythical của tướng; migration
sửa lỗi đó.

Migration `20261212120000_mythic_pace_two_mythicals.sql`; con số chung ở
`MYTHIC_SHARDS` (`packages/shared/src/shop.ts`), test so hai bên.

### Người chơi đều đặn là ai

Chơi mỗi ngày **khoảng nửa tiếng** cho mảnh, theo một trong ba cách:

- **Chỉ raid (chơi một mình được):** 3 lượt qua boss 2★. Một lượt đánh
  khoảng 90 giây (trung vị thật, 28 ngày tới 1/12), cộng sảnh và màn kết quả
  thì khoảng 3 phút: **~10 phút**.
- **Chỉ PvP:** 9 trận với người, thắng một nửa. Một trận khoảng 3 phút kể cả
  chọn tướng ([pvp-rewards.md](pvp-rewards.md)): **~27 phút**.
- **Trộn:** 2 lượt qua boss và 3 trận PvP: **~15 phút**.

Số liệu thật (chỉ đọc, tổng hợp, không tính tài khoản admin, 28 ngày tới
12/12): 13 người chơi, 37 ngày có chơi; một ngày có chơi trung vị **4 trận**
(2 với bot), chỉ 14/37 ngày có trận với người; **không ai raid từ 2/12**.
Nên nhịp phải đúng cho cả người không raid, và người chỉ đánh bot thì vẫn
chỉ có mảnh từ Thông thạo (bot không cho mảnh, như trước: dễ cày).

### Số mảnh: trước và sau

| Luật                         | Trước (2/12)   | Sau (12/12)    |
| ---------------------------- | -------------- | -------------- |
| Qua boss 1★ / 2★ / 3★        | 6 / 8 / 10     | 6 / 8 / 10     |
| Đánh nhóm (2+ người)         | +2             | +2             |
| Thua raid sau 60 giây        | 2              | 2              |
| Trần raid mỗi ngày           | 50             | 50             |
| Trận với người: thắng / thua | 3 / 1          | **4 / 2**      |
| Trần PvP mỗi ngày            | 15             | **25**         |
| Giờ Vàng (trần riêng)        | 30             | 30             |
| Truy nã (trần ngày)          | 15             | 15             |
| Spire (lần đầu mỗi tầng)     | 2, tầng boss 8 | 2, tầng boss 8 |
| Mảnh cần cho một Mythical    | 300            | **750**        |

Raid giữ nguyên: nó đã cho đúng nhịp khi `need` lên 750. PvP tăng để người
chỉ đánh với người cũng tới nơi trong khoảng 30 ngày như người raid (trước
đây trần 15 làm họ chậm hơn rõ).

**Thanh đã đầy giữ nguyên là đầy.** Thanh nào đã tới 300 (đủ mở theo luật
cũ) mà chưa tiêu được nâng lên 750 trong migration, ghi vào sổ mảnh với lý do
`migration`, mã `need-750` (chạy lại không cộng lần hai). Ngày 12/12 chưa
thanh nào trên server tới 300 (cao nhất 240), nên hiện không ai được nâng;
khoá này chỉ để không ai mất một lần mở đã đủ nếu họ chạm 300 trước khi bản
này lên. Thanh đang dở thì giữ số mảnh, chỉ mốc cuối dời từ 300 lên 750
(240/300 thành 240/750).

### Nhịp: trước và sau

| Người chơi                               | Trước: mảnh/ngày → ngày | Sau: mảnh/ngày → ngày |
| ---------------------------------------- | ----------------------- | --------------------- |
| Đều đặn, chỉ raid (3 lượt qua boss 2★)   | 24 → 12,5               | **24 → 31**           |
| Đều đặn, chỉ PvP (9 trận, thắng một nửa) | 15 (trần) → 20          | **25 (trần) → 30**    |
| Đều đặn, trộn (2 lượt + 3 trận)          | 22 → 13,6               | **25 → 30**           |
| Chơi nhiều (raid tới trần, PvP tới trần) | 65 → 4,6                | **75 → 10**           |
| Ít (1 lượt qua boss, hoặc 3 trận)        | 8 hoặc 6 → 38–50        | **8 hoặc 9 → 83–94**  |

Người chơi PvP thêm Giờ Vàng (thứ 6, 7, CN, 6–9 giờ tối) có thêm tới 30 mảnh
mỗi tối đó; Thông thạo (10/20/30 mỗi tướng), truy nã và Spire lần đầu làm
nhanh thêm. Người chơi nhiều cộng thêm Giờ Vàng thì khoảng 8–10 ngày.

### Thưởng có đáng công không (CLAUDE.md, "Rewards")

- **Cùng thời gian đó trả gì:** mảnh đến cùng với xu, không thay xu. Nửa tiếng
  PvP (9 trận, thắng một nửa) trả khoảng 135 xu; 3 lượt qua boss trả 180 xu
  và 50 xu lượt đầu ngày ([economy-review.md](economy-review.md)). Ba mươi
  ngày như vậy là khoảng 4.000–7.000 xu **và** một Mythical; một skin
  Legendary giá 5.500 xu. Mythical là thứ chỉ mảnh mở được, nên là mục tiêu
  một tháng, không phải "chút thêm".
- **Cày bằng hai tài khoản:** hai tài khoản đánh nhau, mỗi bên tối đa 25
  mảnh/ngày, tức một Mythical trong khoảng 30 ngày, bằng đúng một người chơi
  đều đặn thật; vẫn cần trận đủ 20 giây, có tham gia, không bỏ trận; bot vẫn
  không cho mảnh; trần truy nã 15 giữ nguyên. Không nhanh hơn người chơi
  thật.
- **Người mới thấy gì:** thanh mảnh đọc số từ `MYTHIC_SHARDS` (`{need}`,
  `{n}`), nên app mới tự hiện 750. Không câu chữ nào nói số ngày hay "sắp
  xong" theo tỉ lệ. App cũ vẫn hiện 300 trong phần hướng dẫn cho tới khi cập
  nhật (server quyết số thật).

### Đo lại

Như §3: khi có khoảng 50 người chơi mỗi tuần trong 4 tuần, đo số ngày thật
từ lần đầu chơi một tướng tới khi mở Mythical của nó. Muốn chỉnh thì đổi
`arena_mythic_shard_rule` bằng migration mới **và** `MYTHIC_SHARDS` cùng lúc.

## 12. Hai Mythical mỗi tướng và danh hiệu Twice Mythic (14/12/2026)

Phần sở hữu của bộ Goldmend (PR 1 trong kế hoạch ở
[goldmend/PROPOSAL.md](goldmend/PROPOSAL.md) §4). Chưa có món Goldmend nào
lên Shop: mỗi lượt vẽ (PR 2–4) thêm sáu món của mình.

- **Danh hiệu Twice Mythic** (Legendary, không phải Mythical: thời gian
  mang lại, không phải kỹ năng hay trận khó nhất, `title-tier.ts`): có đủ hai
  Mythical của **một** tướng thì nhận, **một lần mỗi tài khoản**. Migration
  `20261214120000_twice_mythic_title.sql` thêm dòng danh hiệu và định nghĩa
  lại `arena_buy_item` từ bản `20261202090000`, giữ nguyên từng chữ, chỉ thêm
  một bước sau khi mở một Mythical. Giá, mảnh, xu, nhánh tester và các lỗi
  báo ra không đổi. `arena_buy_item` là đường duy nhất đưa Mythical tới người
  chơi (không gói nào chứa Mythical). Tester mở miễn phí cả hai cũng nhận
  danh hiệu, có ghi trong `arena_admin_audit`.
- **Dữ liệu chung:** `Collection` có `goldmend` (tên "Goldmend"),
  `TWICE_MYTHIC_TITLE`, và `mythicalsOf(champion)` (`packages/shared/src/shop.ts`): danh sách Mythical
  của một tướng. Code nào cần Mythical của một tướng đọc danh sách này, không
  lấy cái đầu tiên.
- **Client:** Mythic Hall trên điện thoại (`mythicPick` trong
  `fitting-room-view.ts`) hiện mỗi Mythical của tướng một thẻ, kèm ba bậc
  thức tỉnh; dấu vàng ở hàng tướng chỉ hiện khi có đủ mọi Mythical của tướng
  đó. Lưới trên máy tính, số "x/y của bạn", `roster-view.ts`,
  `loading-preview.ts` và lời báo mảnh trong `accounts.ts` vốn đã đọc theo
  từng skin hoặc lọc cả danh sách, nên tự hiện đủ khi Goldmend lên Shop.
- **Sáu ngôn ngữ:** tên bộ (Goldmend, Hàn Vàng, Oro Remendado, 金缮, 金継ぎ,
  골드멘드) và danh hiệu (Twice Mythic, Song Thần Thoại, Doble Mítico,
  双重神话, ダブルミシック, 더블 신화). Tên 18 skin vào i18n cùng các skin ở
  PR vẽ.
- **Test:** `tests/integration/mythic-shards.test.ts`: mở được cả hai
  Mythical của một tướng; danh hiệu đến một lần (thêm cặp của tướng thứ hai
  không thêm danh hiệu); một Mythical, hoặc mỗi tướng một cái, không cho
  danh hiệu và trả như cũ; tester mở cả hai cũng nhận. Các test "ngừng gom"
  (ở đây và `mastery-rewards.test.ts`) cho sở hữu **mọi** Mythical đang bán
  của tướng, nên vẫn đúng khi Goldmend lên Shop (đã chạy thử cùng nhánh vẽ).
  `GOLDMEND_NAMES` và 18 skin vào ở PR vẽ.
