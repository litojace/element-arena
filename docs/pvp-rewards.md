# Phần thưởng PvP: đo đạc và thay đổi (1/12/2026)

> **Kết luận ngắn:** PvP đang trả **ít xu mỗi phút nhất** trong game và **ít XP
> mỗi phút hơn cả đánh bot Normal nhanh**, dù game lấy PvP làm trọng tâm. Một
> phần ba số ngày chơi PvP chạm trần 10 trận, và Free-for-all trả 3 người thua
> như nhau dù họ có thắng ván nào hay không. Thay đổi (migration
> `20261201120000_pvp_rewards.sql`), chỉ cho trận **đấu với người**:
>
> |                                    |  Xu |  XP | Trước     |
> | ---------------------------------- | --: | --: | --------- |
> | Thắng (duel, 2v2, FFA hạng 1)      |  20 | 100 | 15 xu, 75 |
> | Thua                               |  10 |  60 | 6 xu, 50  |
> | Thua FFA nhưng thắng ít nhất 1 ván |  14 |  75 | 6 xu, 50  |
> | Số trận có xu mỗi ngày             |  15 |   — | 10        |
>
> **Cập nhật 4/12/2026:** XP trận với người thành thắng 130, thua 80, thua FFA
> có ván 100 (bảng dưới là số cũ; migration `20261206120000`, cùng lúc XP raid
> theo số sao của boss: [rewards-audit.md](rewards-audit.md) mục 6.2). Xu
> không đổi.
>
> Bot giữ nguyên: 25 XP, không xu (Quick Match gặp bot thay người: thắng 5 xu,
> dùng chung trần; từ 5/12 trần riêng 5 lần/ngày, xem
> [rewards-audit.md](rewards-audit.md) 6.5). Tổng xu vào của cả game tăng khoảng **3–5 %**; kinh tế vẫn xa
> lạm phát (0 lần mua từ 21/11, ví trung vị 302 xu).

Chỉ đọc số tổng hợp (`SELECT` trên production, log `arena-match` của server
game trên Render): không tên, email hay id người chơi. Cỡ mẫu còn rất nhỏ (7
người chơi PvP trong 28 ngày), nên các con số là **dấu hiệu**; luật trong code
là phần chắc chắn.

## 1. Luật trước thay đổi

Đọc từ định nghĩa hàm đang chạy trên production (khớp migration 025, 028,
`20261119170000`, `20261126120000`):

| Trận                                         | Xu                         | XP (trước Daily Spark) |
| -------------------------------------------- | -------------------------- | ---------------------- |
| Với người (≥ 2 người, không bot), mọi chế độ | thắng 15, thua 6           | thắng 75, thua 50      |
| Quick Match, bot thay người                  | thắng 5, thua 0            | 25                     |
| Bot từ menu                                  | 0                          | 25                     |
| Trần                                         | 10 trận có xu/ngày (chung) | không trần             |

Điều kiện chung: ≥ 20 giây chơi, có tham gia, không bỏ trận. Daily Spark nhân
đôi 500 XP đầu mỗi ngày. XP còn đẻ ra xu: 50 xu mỗi bậc Season (800 XP), 30 xu
mỗi cấp.

"Thắng" ở FFA là **chỉ người về nhất** (`arena.winner === p.id`), nên 3/4 người
chơi FFA luôn nhận mức thua.

## 2. Số liệu (28 ngày đến 1/12)

**Xu PvP:** 1.271 trên 21.837 xu kiếm được (**5,8 %**), 7 người, 22 ngày-người,
trung bình 5,8 trận có xu mỗi ngày. **7/22 ngày (32 %) chạm trần 10.** Thắng 56,
thua 71 (thua nhiều hơn thắng vì FFA có 3 người thua mỗi trận).

**XP trận:** 379 dòng `match`: 90 trận thắng người (75), 115 trận thua người
(50), 174 trận bot (25).

**Độ dài trận** (log `arena-match`, giây trong trận):

| Trận                   | Mẫu | Thời lượng                |
| ---------------------- | --: | ------------------------- |
| Duel với người         |   6 | 90–210 s, trung vị ~121 s |
| Duel bot Hard          | ~20 | 40–165 s, thường 90–110 s |
| Duel bot Normal / Easy | ~15 | thường 26–45 s            |

Cộng ~1 phút chọn tướng, Ready và màn kết quả, một trận PvP chiếm khoảng
**3 phút**; một trận bot Normal khoảng 1 phút.

**Ví và chi tiêu:** 18 ví, trung vị 302 xu, 1 ví vượt giá Legendary (5.500).
**0 lần mua** từ 21/11. Không có dấu hiệu thừa xu.

## 3. Vấn đề

1. **PvP trả ít xu nhất mỗi phút.** Trận trung bình (50 % thắng) 10,5 xu / ~3
   phút ≈ **3,5 xu/phút**, so với Plaza 4–6 và nhiệm vụ Lobby 7–8
   (`docs/plaza-economy.md`). Game lấy PvP làm trọng tâm mà PvP lại là cách
   kiếm xu kém nhất.
2. **PvP trả ít XP mỗi phút hơn bot dễ.** 62,5 XP / 3 phút ≈ 21 XP/phút, trong
   khi bot Normal 25 XP / ~1 phút ≈ 25 XP/phút. Người chơi được thưởng vì né
   người thật.
3. **Trần 10 trận cắt người chơi PvP nhiều nhất** (32 % số ngày PvP).
4. **FFA bất công:** người thua 3–2 và người thua 3–0 đều 6 xu; trung bình
   mỗi ghế FFA chỉ 8,25 xu và 56 XP, thấp hơn duel (10,5 và 62,5) dù trận dài
   hơn.
5. **Thua quá rẻ (6 = 40 % trận thắng).** Người chơi của game giỏi (chủ game,
   30/11), người mới sẽ thua nhiều; ít người online nên không ghép được theo
   trình độ.

## 4. Thay đổi và lý do

| Luật                            | Mới           | Lý do                                                                                                |
| ------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------- |
| Thắng                           | 20 xu, 100 XP | Thắng vẫn gấp đôi thua về xu; đưa PvP lên ~5 xu/phút (giữa Plaza và nhiệm vụ).                       |
| Thua                            | 10 xu, 60 XP  | 50 % trận thắng: thua vẫn đáng chơi, nhưng cố tình thua mất 10 xu mỗi trận nên không có lợi.         |
| Thua FFA có thắng ≥ 1 ván       | 14 xu, 75 XP  | Thưởng người đánh sát nút; số ván thắng do server đếm (`arena.scores`), không do máy người chơi gửi. |
| Trần                            | 15 trận/ngày  | ~45 phút PvP có xu; tối đa 300 xu/ngày (bằng trần raid 5 × 60).                                      |
| Bot, Quick Match bot thay người | giữ nguyên    | Bot chơi một mình và nhanh được, dễ cày; không thưởng thêm.                                          |

Không đổi: 2v2 trả như duel (một nửa số người thắng); phòng có bot (kể cả 2v2/FFA
Quick Match lấp bằng bot) tính là trận bot, vì người chơi có thể cùng đội để cày
bot.

### Ước tính

| Mỗi trận                | Trước: xu / XP | Sau: xu / XP |
| ----------------------- | -------------: | -----------: |
| Duel / 2v2 (50 % thắng) |    10,5 / 62,5 |      15 / 80 |
| Mỗi ghế FFA (*)         |    8,25 / 56,3 |    ~14 / ~76 |

(*) giả sử trung bình 1,5 trong 3 người thua có thắng ít nhất một ván.

XP thêm ~17,5 mỗi trận duel ≈ 1 xu Season mỗi trận: không đáng kể.

| Kiểu người chơi (`docs/economy-review.md` mục 4) | PvP trước | PvP sau | Tổng/ngày trước → sau |
| ------------------------------------------------ | --------: | ------: | --------------------: |
| Ít: 1 thắng 1 thua                               |        21 |      30 |             180 → 190 |
| Vừa: 4 trận                                      |        42 |      60 |             510 → 530 |
| Nhiều: 10 trận trước, 15 trận sau (60 % thắng)   |       114 |     240 |         1.190 → 1.340 |

Ngày chơi để mua skin Epic (3.500): kiểu Vừa 6,9 → 6,6; kiểu Nhiều 2,9 → 2,6.
Người chơi PvP nhiều nhất nhanh hơn ~10 %, người ít gần như không đổi.

Nếu 28 ngày vừa qua chạy theo luật mới: xu PvP ~1.830 thay vì 1.271, cộng tối
đa ~500 từ 7 ngày chạm trần → **+600 đến +1.100 xu** trên 21.837, tức **3–5 %**.

### Rủi ro: hai tài khoản đánh cho nhau

Hai tài khoản (một người hai máy, hay hai bạn) vào phòng riêng, đánh trận ngắn
nhất có xu (≥ 20 giây, có tham gia): trước tối đa 150 xu/ngày mỗi tài khoản,
sau tối đa 300 (luôn thắng) hoặc 225 (thắng thua luân phiên). Trần ngày giữ mức
này ngang trần raid. Thua chỉ được nửa xu, nên "cho thắng" không lời hơn chơi
thật. Theo dõi bằng truy vấn ở mục 6.

## 5. Đã làm gì trong code

- `supabase/migrations/20261201120000_pvp_rewards.sql`: bốn hàm nhỏ
  (`arena_pvp_coins`, `arena_pvp_xp`, `arena_pvp_paid_per_day`,
  `arena_pvp_rounds`) và ba hàm ghi trận thay tại chỗ, chỉ đổi dòng thưởng.
  Lần chỉnh sau chỉ cần đổi một hàm nhỏ.
- Server gửi `rounds` (số ván phe người chơi thắng) trong biên nhận trận
  (`apps/server/src/server.ts`). Biên nhận cũ không có `rounds` trả mức thua
  thường.
- `COINS` và `PVP_XP` trong `packages/shared/src/shop.ts` khớp với DB
  (`tests/integration/pvp-rewards.test.ts` kiểm cả hai); Fitting Room và
  Missions đọc từ đó. Ghi chú trên Missions sửa luôn câu sai cũ "trận bot không
  trả xu" (Quick Match bot thay người trả 5).

## 6. Xem lại khi nào

Khi có ≥ 50 người chơi mỗi tuần trong 4 tuần:

- Trên 30 % ngày PvP chạm trần 15 → nâng trần (20) trước khi nâng giá mỗi trận.
- PvP vượt 25 % tổng xu kiếm được, hoặc ≥ 20 % ví giữ ≥ 5.500 xu mà 14 ngày
  không mua → giảm lại hoặc thêm chỗ tiêu xu.
- Một cặp tài khoản gặp nhau > 15 trận/ngày nhiều ngày liền → xem xét giới hạn
  xu theo cặp đối thủ.

```sql
-- Ngày PvP chạm trần, 28 ngày gần nhất
with d as (select player_id, day, count(*) n from arena_coin_ledger
           where reason = 'pvp' and day >= current_date - 28 group by 1, 2)
select count(*) ngay, count(*) filter (where n >= 15) cham_tran from d;
-- Tỷ lệ xu PvP trên tổng xu kiếm được
select round(100.0 * sum(amount) filter (where reason = 'pvp') / sum(amount), 1)
from arena_coin_ledger where amount > 0 and day >= current_date - 28;
```
