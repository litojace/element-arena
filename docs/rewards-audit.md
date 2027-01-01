# Rà soát toàn bộ phần thưởng (4/12/2026)

> **Tóm tắt.** Phần thưởng nhìn chung **đáng công** với cả người mới lẫn người
> chơi lâu: món đầu tiên (skin Common) đến trong 1–2 ngày chơi, skin Epic
> trong 1–2 tuần với người chơi đều đặn, Mythical đầu tiên trong 5–25 ngày
> tuỳ mức chơi. Đánh người trả hơn đánh bot cho mỗi trận. Có **một lỗ hổng
> cày mảnh** đã sửa ngay (mảnh truy nã không có trần ngày) và **một vấn đề bảo
> mật** đã sửa sau khi chủ game duyệt (mục 6.1).
> Phần còn lại là đề xuất kèm số, chờ thêm người chơi để đo, hoặc chờ chủ game
> quyết.
>
> Đã sửa: migration `20261206090000_bounty_shard_cap.sql` (mục 5.1).

Chỉ đọc số tổng hợp trên production (`SELECT` đếm và gộp; không tên, email hay
id người chơi). Cỡ mẫu rất nhỏ (**4 người hoạt động trong 7 ngày, 15 trong 28
ngày**), nên số liệu là **dấu hiệu**; phần chắc chắn là luật trong code
(`COINS`, `MYTHIC_SHARDS`, `GOLDEN_HOUR`, `BOUNTY`, `RIVAL`, `MASTERY_REWARDS`,
`HONOR_REWARDS`, `RANK_TIERS`, `SEASON_REWARD_COINS`, `WEEKEND_CUP`,
`PLAZA_QUESTS`, `PET_*` trong `packages/shared`, và định nghĩa hàm `arena_*`
đang chạy, đọc thẳng từ database).

## 1. Bản đồ phần thưởng

Thời lượng: trận người ~3 phút cả chọn tướng và màn kết quả (duel trung vị
~121 giây trong trận), trận bot Normal ~1 phút, raid ~95 giây trong trận
(~2,5 phút cả vào ra) (`docs/pvp-rewards.md`, `docs/mythic-shards.md`).
"Xu/phút" là ước tính cho một trận trung bình (50 % thắng), chưa tính nhiệm vụ
mà trận đó cũng đẩy lên.

### 1.1 Lặp lại hằng ngày

| Nguồn                              | Trả                                                            | Trần                                |                Xu/phút |        XP/phút | Mảnh/giờ (tới trần) |
| ---------------------------------- | -------------------------------------------------------------- | ----------------------------------- | ---------------------: | -------------: | ------------------- |
| Trận với người                     | thắng 20 xu/100 XP/3 mảnh; thua 10/60/1; thua FFA có ván 14/75 | 15 trận có xu/ngày; mảnh 15/ngày    |                     ~5 |            ~27 | ~40                 |
| … trong Golden Hour (T6–CN 6–9 PM) | gấp đôi xu và mảnh                                             | vẫn 15 trận; mảnh thêm 30/ngày      |                    ~10 |            ~27 | ~80                 |
| Quick Match, bot thay người        | thắng 5 xu, 25 XP                                              | chung trần 15 trận PvP              |                     ~3 |         ~17–25 | 0                   |
| Bot từ menu, arcade với bot        | 25 XP, 0 xu                                                    | không                               |                      0 |         ~17–25 | 0                   |
| Raid qua boss                      | 60 xu, 200 XP, 6/8/10 mảnh theo sao (+2 nhóm)                  | 5 lần có xu/ngày; mảnh 50/ngày      |    **~24** (5 lần đầu) |        **~80** | ~190                |
| Raid thua (≥ 60 giây)              | 20–60 XP theo pha, 2 mảnh                                      | chung trần mảnh raid                |                      0 |            ~15 | ~50                 |
| Nhiệm vụ ngày (6)                  | 2×40, 2×70, 2×120, +50 đủ 6, +300 mỗi 7 ngày liền              | 6/ngày, đổi 5 lần                   |       ~8,5 (cộng thêm) | 50 XP/nhiệm vụ | 0                   |
| Nhiệm vụ Plaza (6)                 | 30+30+20+20+10+5 = 115 (trước 25/12: 100)                      | 115/ngày                            |                    5–8 |              0 | 0                   |
| Quà 7 ngày                         | 50, 100 XP, 75, 150 XP, 100, 200 XP, 200 (tuần đầu: aura)      | 1 lần/ngày                          | (425 xu + 450 XP/tuần) |              — | 0                   |
| Truy nã (kết thúc chuỗi ≥ 3)       | 10 xu × chuỗi (≤ 50), mảnh = chuỗi (≤ 5)                       | 150 xu/ngày; **mảnh 15/ngày (mới)** |                      — |              — | —                   |
| Đối thủ truyền kiếp                | 50 xu lần đầu thắng mỗi rival, danh hiệu Rival Slayer          | 150 xu/ngày, mỗi rival một lần      |                      — |              — | 0                   |
| Golden Hour push, chuỗi thắng      | chỉ thông báo / chip                                           | —                                   |                      — |              — | —                   |

XP còn đẻ ra xu: **Season** 50 xu mỗi bậc (30 bậc × 800 XP mỗi tháng, tối đa
1.500 xu/tháng; thêm 4 mục tiêu tuần × 250 XP Season) và **cấp độ** 30 xu mỗi
cấp dưới 50, 100 xu mỗi cấp từ 50 (100 → 11.250 XP mỗi cấp; từ bản 2.0, 100 → 14.050). Daily Spark nhân
đôi 500 XP đầu mỗi ngày. Quy đổi: ~0,06 xu/XP qua Season (đến trần) và
0,01–0,3 xu/XP qua cấp độ.

### 1.2 Theo tuần, theo tháng

| Nguồn                               | Trả                                                                                                                  | Ghi chú                                                      |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Weekend Cup (bảng mới, session Cup) | hạng 1: 600 xu, 30 mảnh, danh hiệu, khung avatar; hạng 2: 400 xu, 20 mảnh; hạng 3: 250 xu, 15 mảnh; đủ 3 trận: 75 xu | điểm trong Golden Hour; tối đa 3 trận/cặp, 15 trận/cuối tuần |
| Thưởng mùa rank (tháng)             | Sprout 0 · Spark 50 · Flare 100 · Tempest 150 · Prism 250 · Nova 400 · Legend 600 + huy hiệu mùa                     | theo bậc cao nhất trong tháng                                |
| Season (tháng)                      | tối đa 1.500 xu + 4 cosmetic                                                                                         | từ XP                                                        |

### 1.3 Một lần

| Nguồn                    | Tổng                                                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Spire (70 tầng, lần đầu) | 7.530 xu, 182 mảnh                                                                                                                |
| Mastery (mỗi tướng)      | Bronze 50 · Silver 100 + 10 mảnh · Gold 150 + 20 · Crystal 250 + 30 + danh hiệu; 18 tướng: **9.900 xu, 1.080 mảnh, 18 danh hiệu** |
| Thang rank (7 bậc)       | 2.500 xu + danh hiệu mỗi bậc                                                                                                      |
| Vinh danh (GG)           | 10 → 50 xu, 25 → 100, 50 → 150 + Good Sport: 300 xu                                                                               |
| Sổ cá Plaza              | 335 xu                                                                                                                            |
| Cấp 1–100                | ~6.500 xu (30 mỗi cấp tới 49, 100 mỗi cấp từ 50), cosmetic và danh hiệu theo mốc                                                  |
| Trial cũ đổi sang mảnh   | 10 mảnh/trận thắng Trial (đã trả: 2.700 mảnh cho 8 người)                                                                         |

### 1.4 Phía tiêu

| Món                   | Giá                                                                     |
| --------------------- | ----------------------------------------------------------------------- |
| Skin                  | Common 500 · Rare 1.500 · Epic 3.500 · Legendary 5.500                  |
| Mythical              | 300 mảnh của tướng đó, 0 xu                                             |
| Bộ Look               | thường ~3.840 · cao cấp ~6.140 · Galaxy/Borealis ~9.600 (−20 %)         |
| Bộ 18 skin (−20 %)    | Rare 21.600 · Legendary 79.200                                          |
| Pet                   | 24 giờ thử miễn phí; 1/7/30 ngày sức mạnh 120/600/1.800; skin 300–4.500 |
| Giảm giá Today's Pick | −20 % một món                                                           |

## 2. Số liệu production (28 ngày đến 4/12)

| Nguồn (`reason`)                                 |    Xu | Người |
| ------------------------------------------------ | ----: | ----: |
| mission                                          | 5.760 |    12 |
| season                                           | 4.150 |    11 |
| level                                            | 2.640 |    14 |
| mastery (gồm trả bù 1/12)                        | 2.200 |     8 |
| raid                                             | 1.800 |     5 |
| spire                                            | 1.210 |     4 |
| plaza-quest                                      | 1.019 |     4 |
| pvp                                              |   910 |     8 |
| daily-gift                                       |   450 |     3 |
| fish, missions-bonus, rank-tier, cũ (leaf, wish) | 1.057 |     — |

- Thu nhập mỗi ngày chơi (bỏ khoản một lần): **trung vị 220, p75 450, p90
  608** (60 ngày-người, 14 người).
- **Chưa có dòng nào** từ golden, bounty, rival, honor, thưởng mùa rank: các
  tính năng mới từ 1–2/12, và chỉ 4 người chơi trong tuần. Chưa có chuỗi thắng
  ≥ 3, chưa có lần vinh danh, chưa có lần mua pet.
- Mảnh: 58 dòng tướng có mảnh, trung vị 20, chưa tướng nào đủ 300; 1 Mythical
  đã mở. Raid/PvP chưa cấp mảnh nào từ khi có mảnh (2/12): từ 1/12 chỉ có 4
  raid và 8 trận.
- Ví: 19 ví, trung vị 300, p75 2.488, p90 3.489, 1 ví vượt giá Legendary.
  Chi tiêu 28 ngày: 5 lần mua, 12.700 xu (đều trước 21/11).
- XP 28 ngày: Spark 15.185, trận 14.350, raid 8.000 (chỉ 5 người, 56 lượt),
  nhiệm vụ 4.700.

## 3. Ba kiểu người chơi

Mỗi **ngày có chơi**, luật hiện tại, Season 30 × 800 XP. Ước tính; người chơi
thật hiện ở dưới mức "Ít" (trung vị 220).

| Nguồn / ngày            | Ít (~15 phút)            | Vừa (~45 phút)     | Nhiều (~2 giờ)                    |
| ----------------------- | ------------------------ | ------------------ | --------------------------------- |
| Nhiệm vụ Lobby          | 2 dễ = 80                | 2 dễ + 2 vừa = 220 | cả 6 + 50 + chuỗi 300/7 ≈ 553     |
| Raid                    | 0                        | 2 lần qua = 120    | 5 lần = 300                       |
| PvP                     | 1 thắng 1 thua = 30      | 4 trận = 60        | 15 trận, 60 % thắng = 240         |
| Plaza (trước 25/12)     | 45                       | 70                 | 100                               |
| Quà 7 ngày (425/7)      | 61                       | 61                 | 61                                |
| Cấp độ                  | ~30                      | ~50                | ~60                               |
| Season (đến trần tháng) | ~37                      | ~55                | ~50                               |
| Truy nã, rival          | 0                        | 0                  | ~30                               |
| **Tổng**                | **≈ 280**                | **≈ 640**          | **≈ 1.390** (ngày Golden ≈ 1.630) |
| **Mảnh/ngày**           | ~12 (1 raid 2★ + 2 trận) | ~24                | 65 (raid 50 + PvP 15), Golden +30 |

### 3.1 Bao lâu cho một món (ngày có chơi)

| Món                     |    Giá | Trung vị thật (220) | Ít (280) | Vừa (640) | Nhiều (1.390) |
| ----------------------- | -----: | ------------------: | -------: | --------: | ------------: |
| Skin Common             |    500 |                 2,3 |      1,8 |       0,8 |           0,4 |
| Skin Rare               |  1.500 |                 6,8 |      5,4 |       2,3 |           1,1 |
| Skin Epic               |  3.500 |                15,9 |     12,5 |       5,5 |           2,5 |
| Skin Legendary          |  5.500 |                25,0 |     19,6 |       8,6 |           4,0 |
| Bộ Look thường          |  3.840 |                17,5 |     13,7 |       6,0 |           2,8 |
| Bộ Look Galaxy          |  9.600 |                43,6 |     34,3 |      15,0 |           6,9 |
| Bộ 18 skin Rare         | 21.600 |                  98 |       77 |        34 |            16 |
| Bộ 18 skin Legendary    | 79.200 |                 360 |      283 |       124 |            57 |
| Pet: 30 ngày sức mạnh   |  1.800 |                 8,2 |      6,4 |       2,8 |           1,3 |
| **Mythical (300 mảnh)** |      — |                 ~25 |      ~25 |     ~12,5 |          ~4,6 |

Spire lần đầu (182 mảnh) và Mastery (tới 60 mảnh mỗi tướng) rút ngắn Mythical
đầu tiên: người leo Spire đều đặn có thể có trong 1–2 tuần dù chơi ít.

Khoản một lần (Spire 7.530, Mastery tới 9.900, thang rank 2.500) cho người mới
và người quay lại một "vốn" lớn trong vài tuần đầu: khoảng 20.000 xu, đủ 3–4
skin Legendary.

## 4. Đánh giá

### 4.1 Người mới có bị bỏ lại không?

**Không.** Ngày đầu: quà ngày 1 (50), cấp 2–10 nhanh (100–325 XP mỗi cấp, 30
xu mỗi cấp, ~270 xu), First Win XP, Mastery Bronze sau 5 trận (50), nhiệm vụ
chỉ giao loại chơi một mình cho người chưa gặp ai. Skin Common trong 1–2 ngày.
Thua người chơi giỏi vẫn được nửa xu (10) và 1 mảnh; Cup cho 1 điểm mỗi trận
thua và 75 xu khi đủ 3 trận. Rủi ro duy nhất: Mythical bằng mảnh dồn về người
chơi raid nhiều; người chỉ đánh PvP ít mất ~2–3 tháng cho một Mythical.

### 4.2 Đánh bot có lời hơn đánh người không?

- **Mỗi trận: không.** Bot từ menu 0 xu, 25 XP, 0 mảnh; người 15 xu, 80 XP, 2
  mảnh. Quick Match bot thay người 5 xu/thắng, dùng chung trần với PvP.
- **Nhưng PvE (raid) trả nhiều hơn PvP rất xa mỗi phút:** ~24 xu/phút cho 5 lần
  đầu và ~80 XP/phút không trần, so với PvP ~5 xu và ~27 XP. Raid có trần xu
  5 lần (12 phút), nên về xu đây là "việc hằng ngày" hợp lý, đúng ý chủ game
  (raid là nguồn mảnh chính). Về **XP thì raid không trần**: vì mọi raid giờ là
  Peril 3, mỗi lần qua luôn trả mức cao nhất 200 XP (trước có 100/150/200). Người
  chỉ cày raid đủ 30 bậc Season (24.000 XP) trong ~5 giờ; người đánh PvP cần
  ~15 giờ. Xem đề xuất 6.2.
- Nhiệm vụ (nguồn xu lớn nhất) làm được hết với bot và raid một mình. Đây là
  chủ ý (lúc vắng người), không đổi.
- Mastery tính mọi trận, kể cả bot Easy (trận bot không có thời lượng tối
  thiểu): 60 trận bot Easy (~1 giờ) cho một tướng ra 550 xu + 60 mảnh + danh
  hiệu, ~9 xu/phút, hơn PvP. Chỉ một lần mỗi tướng (18 tướng: ~18 giờ, 9.900
  xu). Xem đề xuất 6.3.

### 4.3 Hai tài khoản đánh cho nhau được bao nhiêu?

Trận ngắn nhất có xu là 20 giây trong trận (~1 phút cả phòng).

| Nguồn       | Tài khoản chính được tối đa                                  | Ghi chú                                             |
| ----------- | ------------------------------------------------------------ | --------------------------------------------------- |
| Xu PvP      | 300/ngày (luôn thắng), 600 trong Golden Hour, trong ~20 phút | ~15–30 xu/phút, gấp 3–6 lần chơi thật; có trần ngày |
| Mảnh PvP    | 15/ngày (+30 Golden)                                         | có trần                                             |
| Truy nã     | 150 xu/ngày; mảnh **trước: không trần**, giờ 15/ngày         | lỗ hổng đã sửa (5.1)                                |
| Rival       | 50 xu mỗi đối thủ khác nhau, một lần                         | cần nhiều tài khoản                                 |
| Vinh danh   | 300 xu, một lần                                              |                                                     |
| Weekend Cup | hạng 1 với chỉ 3 trận nếu bảng vắng                          | xem 6.6                                             |
| XP          | không trần (~100 XP/phút khi luôn thắng)                     | quy ra xu qua Season (trần 1.500/tháng) và cấp độ   |

Tức là với trần ngày hiện có, cặp tài khoản lấy thêm được cỡ **một ngày của
người chơi "Nhiều" trong 20 phút**, không vô hạn. Theo dõi bằng truy vấn ở
mục 7.

### 4.4 Phần thưởng trùng nhau hay vô nghĩa

1. **Mảnh cho tướng đã có Mythical bị bỏ đi lặng lẽ.** `arena_grant_shards`
   không cấp (đúng, vì không còn gì để mở), nhưng Mastery Silver/Gold/Crystal
   trên tướng đó mất 10/20/30 mảnh mà không có gì thay. Ít gặp (1 Mythical
   trên production). Đề xuất 6.4.
2. **Quick Match bot thay người dùng chung trần với PvP.** Người chơi lúc vắng
   gặp bot 15 lần thì hết trần, trận người sau đó trong ngày trả 0. Đã chủ ý
   (`docs/pvp-rewards.md`) và hiếm (2 dòng trong 28 ngày). Đề xuất 6.5.
3. **Hằng số không còn dùng:** `COINS.raidClear` theo Peril 1–2 và
   `COINS.dailyFirstClear` (raid ngày đã bỏ). Vô hại; dọn khi có dịp.
4. Season và cấp độ cùng trả xu theo XP: không trùng (một theo tháng có trần,
   một theo đời tài khoản), giữ.

### 4.5 Nguồn trả quá ít hoặc quá nhiều so với công

- **Quá ít:** PvP vẫn là cách kiếm xu chậm nhất mỗi phút (~5, trừ Plaza 4–6),
  dù đã nâng 1/12. Bù lại PvP giờ có mảnh, truy nã, rival, Cup, vinh danh và
  Golden Hour. Chưa có số liệu sau thay đổi (8 trận từ 1/12): **đo trước khi
  nâng nữa** (6.2).
- **Quá ít:** quà 7 ngày (425 xu/tuần) nhỏ nhưng không tốn công; giữ.
- **Quá nhiều:** XP raid không trần (4.2); Mastery qua bot Easy (4.2).
- **Hợp lý:** nhiệm vụ (7–8 xu/phút, nguồn chính), Plaza (thấp hơn Lobby đúng
  chủ ý), Spire (một lần, lớn), thang rank và thưởng mùa.

## 5. Đã sửa

### 5.1 Mảnh truy nã có trần ngày (migration `20261206090000_bounty_shard_cap.sql`)

**Vấn đề:** kết thúc chuỗi ≥ 3 trả xu (trần 150/ngày) và mảnh bằng độ dài
chuỗi (≤ 5 mỗi lần) nhưng **mảnh không có trần ngày**. Hai tài khoản thay phiên
(A thắng 5 trận liền, B kết thúc chuỗi) lấy ~5 mảnh mỗi 6 trận ngắn, không
giới hạn: ~45 mảnh/giờ, một Mythical trong một buổi tối dài, trong khi raid
(nguồn chính) dừng ở 50/ngày và trận ở 15.

**Sửa:** mảnh truy nã tối đa **15 mỗi ngày Pacific** (ba lần truy nã lớn), bằng
trần mảnh PvP. `BOUNTY.shardsPerDay` khớp `arena_mythic_shard_rule('bountyShardsPerDay')`
(`tests/integration/mythic-shards.test.ts`).

|                                                     | Trước                | Sau    |
| --------------------------------------------------- | -------------------- | ------ |
| Người chơi thật (một truy nã hiếm khi quá 1–2/ngày) | ≤ 5 mỗi lần          | như cũ |
| Cặp tài khoản, một ngày                             | không trần (~45/giờ) | 15     |

Không đổi chữ trên màn hình: hướng dẫn mảnh vẫn ghi "tới 5" mỗi lần, như trần
Golden Hour cũng không ghi.

## 6. Đề xuất (chưa làm)

### 6.1 Bảo mật (đã sửa)

Chủ game duyệt ngày 4/12. Báo cáo trận giờ đi qua đường chỉ dành cho server
(server-only report path): `arena_report_match_for` với service role
(migration `20261206100000`, PR #878), rồi người chơi mất quyền gọi
`arena_report_match` cũ (migration `20261206110000`). Chi tiết không ghi ở
đây vì repo công khai.

### 6.2 XP raid và XP PvP (đã làm, 4/12)

Raid luôn trả 200 XP (mọi raid là Peril 3) ≈ 80 XP/phút không trần, PvP ≈ 27.
Chủ game duyệt làm ngay khi còn ít người chơi (migration
`20261206120000_raid_pvp_xp.sql`, `RAID_XP` và `PVP_XP` trong `shop.ts`):

|                                            | Trước           | Sau                                |
| ------------------------------------------ | --------------- | ---------------------------------- |
| Raid qua boss                              | 200 XP mọi boss | theo sao: 1★ 120 · 2★ 160 · 3★ 200 |
| Từ lần qua thứ 11 trong ngày               | 200             | một nửa (60 / 80 / 100)            |
| Raid thua                                  | 20 XP mỗi pha   | như cũ, không tính vào 10 lần      |
| Trận người: thắng / thua / thua FFA có ván | 100 / 60 / 75   | 130 / 80 / 100                     |
| Trận bot                                   | 25              | 25                                 |

Ước tính (thời gian qua boss trung vị trên production: Cragmuff 97 s, Inkpurr
91 s):

| XP/phút                                    |            Trước |                  Sau |
| ------------------------------------------ | ---------------: | -------------------: |
| Raid Cragmuff (1★)                         |              ~76 | ~46 (từ lần 11: ~23) |
| Raid Inkpurr (2★)                          |              ~79 |                  ~64 |
| Trận người (50 % thắng, ~3 phút)           |              ~27 |                  ~36 |
| 30 bậc Season chỉ bằng raid / chỉ bằng PvP | ~5 giờ / ~15 giờ |   ~7–8 giờ / ~11 giờ |

Ảnh hưởng xu (28 ngày qua, nếu chạy luật mới): người cày raid ~−110 xu Season,
người đánh PvP ~+310: không đáng kể. Xu, mảnh, trần, Daily Spark, nhiệm vụ,
Season và cấp độ không đổi. Rủi ro chấp nhận: hai tài khoản đánh nhau lên XP
nhanh hơn một chút; XP không có trần ngày nhưng chỉ ra xu tới 1.500 Season mỗi
tháng và xu cấp độ một lần, và không bao giờ đổi chỉ số chiến đấu.

### 6.3–6.5 (đã làm, 5/12)

Chủ game: "làm luôn 3 đề xuất còn lại". Một migration,
`20261206130000_mastery_and_quick_bot.sql`; `MASTERY_RULE` (`accounts.ts`) và
`COINS.quickBotPerDay` (`shop.ts`) giữ cùng số.

|                                                             | Trước                                                     | Sau                                                                                                                       |
| ----------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **6.3** Trận tính Mastery                                   | mọi trận, kể cả bot Easy (không có thời lượng tối thiểu)  | trận với người, hoặc bot Normal/Hard. **Mọi trận đã chơi trước ngày đổi vẫn tính**, nên không ai tụt bậc hay mất huy hiệu |
| Cày Mastery bằng bot Easy                                   | 60 trận (~1 giờ) = 550 xu + 60 mảnh + danh hiệu mỗi tướng | không còn được; phải đánh bot Normal/Hard (trận dài và khó hơn) hoặc người                                                |
| **6.4** Mảnh Mastery cho tướng đã có Mythical (hoặc đủ 300) | mất                                                       | **5 xu mỗi mảnh** không vào được (Silver 50, Gold 100, Crystal 150 xu)                                                    |
| **6.5** Thắng Quick Match bot thay người                    | 5 xu, dùng chung 15 trận PvP có xu                        | 5 xu, **trần riêng 5 lần/ngày**; 15 trận PvP vẫn nguyên                                                                   |
| Ngày chỉ toàn bot thay người                                | tối đa 75 xu                                              | tối đa 25 xu                                                                                                              |

- Đề xuất ban đầu của 6.3 còn có "dài ≥ 20 giây". Bỏ, vì bản tóm tắt trận
  không lưu thời lượng (`docs/match-history.md`); loại bot Easy là đủ chặn
  cách cày nhanh nhất.
- Người chơi thấy: ô Mastery trên màn kết quả của trận bot Easy không còn
  "+1" mà ghi "Easy bots don't count for mastery: try Normal or Hard" (6
  ngôn ngữ, tên độ khó lấy đúng chữ của nút chọn bot); hồ sơ và Roster tính
  bậc theo số trận được tính; Missions ghi trần 5 trận của bot thay người.
- 6.4 áp dụng cho bậc đạt từ nay, không trả bù bậc đã nhận (production mới có
  1 Mythical được mở). 6.5 hiếm khi chạm tới hôm nay (2 lần thắng bot thay
  người trong 28 ngày), nhưng sẽ quan trọng khi Quick Match đông hơn.

### 6.6 Weekend Cup với bảng vắng (cho session Cup)

Với 2–3 người, một cặp tài khoản chỉ cần 3 trận mỗi bên để lên bảng; nếu không
ai khác đủ 3 trận, cặp đó lấy hạng 1 và 2 (1.000 xu, 50 mảnh, danh hiệu, khung).
Gợi ý: cần ≥ 3 người đủ điều kiện mới trả hạng 1–3, hoặc cần đối thủ khác nhau.
**Session Cup quyết định giữ luật đã duyệt** (4/12): với 2–3 người, cả hai
điều kiện có thể khiến một cuối tuần thật không trả gì; cặp tài khoản chỉ thêm
~37 % so với xu Golden Hour đã cày được, và danh hiệu, khung chỉ nhận một lần.
Siết lại (cần đối thủ khác nhau) nếu một cặp giữ hạng 1 + 2 nhiều tuần liền
(`docs/weekend-cup.md` mục 5 và 8).

### 6.7 Giá Shop: giữ nguyên

Không có dấu hiệu lạm phát (ví trung vị 300, không mua từ 21/11) hay quá keo
(món đầu trong 1–2 ngày). Như `docs/economy-review.md`: chờ số liệu.

## 7. Chỉ số theo dõi khi đông người

Xem lại khi có ~50 người chơi mỗi tuần trong 4 tuần, hoặc mỗi tháng:

| Chỉ số                                      | Ngưỡng                                           | Làm gì                                   |
| ------------------------------------------- | ------------------------------------------------ | ---------------------------------------- |
| Tỷ lệ tiêu/kiếm 28 ngày                     | < 30 % và ≥ 20 % ví ≥ 5.500 xu không mua 14 ngày | thêm món mới trước, rồi mới nghĩ tới giá |
| Ngày chơi tới skin Epic đầu tiên (trung vị) | > 21                                             | Epic 3.500 → 3.000 hoặc tăng nhiệm vụ    |
| Ngày PvP chạm trần 15                       | > 30 %                                           | nâng trần 20 trước khi nâng giá mỗi trận |
| Tỷ lệ xu PvP / tổng xu                      | < 10 % sau 4 tuần                                | 6.2 (a)                                  |
| XP raid / XP trận                           | > 50 %                                           | 6.2 (a)                                  |
| Người đủ 30 bậc Season trước ngày 15        | > 30 %                                           | 6.2 (a)                                  |
| Mythical mở mỗi tuần / người chơi           | > 1 / người / tuần                               | trần mảnh raid 50 → 40                   |
| Trận PvP có xu ngắn hơn 45 giây             | > 20 %                                           | nâng thời lượng tối thiểu 20 → 45 giây   |
| Một cặp gặp nhau > 15 trận/ngày nhiều ngày  | bất kỳ                                           | trần xu theo cặp đối thủ                 |
| Ngày chạm trần mảnh truy nã                 | bất kỳ ngày nào, lặp lại                         | xem cặp đó                               |

```sql
-- Xu kiếm theo nguồn, 28 ngày
select reason, sum(amount) xu, count(distinct player_id) nguoi
  from arena_coin_ledger where amount > 0 and day >= current_date - 28
 group by 1 order by 2 desc;
-- Mảnh theo nguồn, 28 ngày
select reason, sum(amount) manh, count(distinct player_id) nguoi
  from arena_mythic_shard_ledger where amount > 0 and day >= current_date - 28
 group by 1 order by 2 desc;
-- XP theo nguồn (raid so với trận), 28 ngày
select source, sum(amount) xp from arena_xp_ledger
 where day >= current_date - 28 group by 1 order by 2 desc;
-- Ngày chạm trần mảnh truy nã (15)
select count(*) from (select player_id, day, sum(amount) s
  from arena_mythic_shard_ledger where reason = 'bounty'
 group by 1, 2 having sum(amount) >= 15) x;
-- Ví đối chiếu với ledger (phải ra 0)
select count(*) from arena_wallets w
  left join (select player_id, sum(amount) s from arena_coin_ledger group by 1) l using (player_id)
 where w.balance <> coalesce(l.s, 0);
```

## Nguồn

`docs/economy-review.md`, `docs/pvp-rewards.md`, `docs/mythic-shards.md`,
`docs/plaza-economy.md`, `docs/rank-road.md`, `docs/pets.md`,
`docs/weekend-cup.md` (bảng thưởng mới của session Cup), `docs/adventure-roadmap.md`,
`docs/hub-redesign/NUMBERS.md`; hàm đang chạy trên production:
`arena_record_activity*`, `arena_pvp_streak_step*`, `arena_rival_step`,
`arena_grant_shards`, `arena_mythic_shard_rule`, `arena_mastery_pay`,
`arena_daily_gift_table`, `arena_pvp_coins`, `arena_pvp_xp`.
